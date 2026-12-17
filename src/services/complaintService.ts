import { z } from 'zod';
import { getLimaParts, getLimaYear, toLimaIsoString } from '@/src/lib/limaTime';
import { getAppMode } from '@/src/lib/mode';
import { getLocalDb, saveLocalDb } from '@/src/services/localDb';
import type { Complaint } from '@/src/types/domain';

export class ComplaintServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ComplaintServiceError';
  }
}

export const complaintInputSchema = z
  .object({
    consumerName: z
      .string()
      .trim()
      .min(3, 'Ingresa tu nombre completo (mínimo 3 caracteres).')
      .max(120, 'El nombre no puede superar los 120 caracteres.'),
    docType: z.enum(['DNI', 'CE', 'PASAPORTE', 'RUC'], {
      error: 'Selecciona el tipo de documento.',
    }),
    docNumber: z.string().trim().min(1, 'Ingresa tu número de documento.'),
    address: z
      .string()
      .trim()
      .min(5, 'Ingresa tu domicilio completo (mínimo 5 caracteres).')
      .max(200, 'El domicilio no puede superar los 200 caracteres.'),
    phone: z
      .string()
      .trim()
      .optional()
      .refine(
        (v) => !v || /^9\d{8}$/.test(v),
        'El celular debe tener 9 dígitos peruanos empezando en 9 o quedar vacío.',
      )
      .transform((v) => (v ? `+51${v}` : undefined)),
    email: z
      .string()
      .trim()
      .email('Ingresa un correo electrónico válido.')
      .max(120, 'Correo demasiado largo.'),
    isMinor: z.boolean().optional().default(false),
    guardianName: z.string().trim().max(120).optional(),
    kind: z.enum(['reclamo', 'queja'], {
      error: 'Selecciona si es reclamo o queja.',
    }),
    itemType: z.enum(['producto', 'servicio'], {
      error: 'Indica si corresponde a un producto o servicio.',
    }),
    claimedAmountSoles: z
      .string()
      .trim()
      .optional()
      .refine(
        (v) => !v || (/^\d+(\.\d{1,2})?$/.test(v) && Number.parseFloat(v) >= 0),
        'Ingresa un monto válido en soles (ej. 85.00).',
      ),
    itemDescription: z
      .string()
      .trim()
      .min(3, 'Describe el producto o servicio contratado.')
      .max(200, 'La descripción no debe superar los 200 caracteres.'),
    detail: z
      .string()
      .trim()
      .min(10, 'Detalla lo ocurrido (mínimo 10 caracteres).')
      .max(2000, 'El detalle no puede superar los 2000 caracteres.'),
    consumerRequest: z
      .string()
      .trim()
      .min(5, 'Indica tu pedido concreto (mínimo 5 caracteres).')
      .max(1000, 'El pedido no puede superar los 1000 caracteres.'),
    acceptedDataNotice: z
      .boolean()
      .refine((v) => v === true, 'Debes aceptar el registro de tus datos para continuar.'),
  })
  .superRefine((data, ctx) => {
    const num = data.docNumber.trim();
    if (data.docType === 'DNI' && !/^\d{8}$/.test(num)) {
      ctx.addIssue({
        code: 'custom',
        path: ['docNumber'],
        message: 'El DNI debe tener exactamente 8 dígitos numéricos.',
      });
    } else if (data.docType === 'CE' && !/^[A-Za-z0-9]{9,12}$/.test(num)) {
      ctx.addIssue({
        code: 'custom',
        path: ['docNumber'],
        message: 'El Carné de Extranjería debe tener entre 9 y 12 caracteres alfanuméricos.',
      });
    } else if (data.docType === 'PASAPORTE' && !/^[A-Za-z0-9]{6,12}$/.test(num)) {
      ctx.addIssue({
        code: 'custom',
        path: ['docNumber'],
        message: 'El pasaporte debe tener entre 6 y 12 caracteres alfanuméricos.',
      });
    } else if (data.docType === 'RUC' && !/^\d{11}$/.test(num)) {
      ctx.addIssue({
        code: 'custom',
        path: ['docNumber'],
        message: 'El RUC debe tener exactamente 11 dígitos numéricos.',
      });
    }

    if (data.isMinor && (!data.guardianName || data.guardianName.trim().length < 3)) {
      ctx.addIssue({
        code: 'custom',
        path: ['guardianName'],
        message: 'Ingresa el nombre del padre, madre o apoderado.',
      });
    }
  });

export type ComplaintFormInput = z.input<typeof complaintInputSchema>;

const localComplaintService = {
  create(rawInput: ComplaintFormInput): Complaint {
    const parsed = complaintInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new ComplaintServiceError(
        firstIssue?.message ?? 'Revisa los campos del formulario.',
      );
    }

    const data = parsed.data;
    const nowMs = Date.now();
    const yearStr = String(getLimaYear(nowMs));
    const db = getLocalDb();
    const prevSeq = db.nextComplaintSeqByYear[yearStr] ?? 0;
    const nextSeq = prevSeq + 1;
    const code = `LR-${yearStr}-${String(nextSeq).padStart(5, '0')}`;

    const claimedAmountCents =
      data.claimedAmountSoles && data.claimedAmountSoles.length > 0
        ? Math.round(Number.parseFloat(data.claimedAmountSoles) * 100)
        : undefined;

    const complaint: Complaint = {
      id: `cmp-${getLimaParts(nowMs).dateKey}-${nextSeq}`,
      code,
      consumerName: data.consumerName,
      docType: data.docType,
      docNumber: data.docNumber.toUpperCase(),
      address: data.address,
      phone: data.phone,
      email: data.email,
      guardianName: data.isMinor ? data.guardianName?.trim() : undefined,
      kind: data.kind,
      itemType: data.itemType,
      claimedAmountCents,
      itemDescription: data.itemDescription,
      detail: data.detail,
      consumerRequest: data.consumerRequest,
      status: 'received',
      createdAt: toLimaIsoString(nowMs),
    };

    saveLocalDb({
      ...db,
      complaints: [complaint, ...db.complaints],
      nextComplaintSeqByYear: {
        ...db.nextComplaintSeqByYear,
        [yearStr]: nextSeq,
      },
    });

    return complaint;
  },

  getByCode(code: string): Complaint | undefined {
    return getLocalDb().complaints.find(
      (c) => c.code.toUpperCase() === code.trim().toUpperCase(),
    );
  },

  list(): Complaint[] {
    return getLocalDb().complaints;
  },
};

export const complaintService =
  getAppMode() === 'system' ? localComplaintService : localComplaintService;
