import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

export type LegalDocKind = 'terminos' | 'privacidad' | 'cambios';

interface LegalSection {
  title: string;
  body: string[];
}

const LEGAL_CONTENT: Record<
  LegalDocKind,
  { label: string; title: string; updated: string; sections: LegalSection[] }
> = {
  terminos: {
    label: 'Términos y condiciones',
    title: 'Términos y condiciones de uso (Demostración)',
    updated: 'Actualizado para demostración local · Lima, Perú',
    sections: [
      {
        title: '1. Naturaleza del sitio de demostración',
        body: [
          'Luvox Pet es un prototipo interactivo en modo local diseñado para mostrar el flujo de tienda para mascotas y reservas de grooming en Lima Metropolitana. No procesa cobros reales ni genera obligaciones comerciales vinculantes.',
          'Todos los importes se muestran de manera referencial en soles peruanos (S/) y los datos de cuentas bancarias o billeteras Yape/Plin (999 999 999 · Luvox Pet DEMO) son ficticios.',
        ],
      },
      {
        title: '2. Reservas de stock y citas de grooming',
        body: [
          'Al confirmar un pedido en la tienda demo, los productos se reservan localmente en tu navegador por un plazo referencial de 24 horas. En el caso de citas de grooming, la retención del horario dura 120 minutos en espera del comprobante referencial.',
          'Luvox Pet brinda servicios exclusivos de estética canina/felina y venta de accesorios y alimento. No presta servicios veterinarios ni emite diagnósticos médicos.',
        ],
      },
      {
        title: '3. Propiedad intelectual y uso adecuado',
        body: [
          'Los textos, catálogos de ejemplo, marcas ficticias y estructura visual de esta demostración no deben utilizarse para suplantar identidad ni recopilar información financiera real.',
        ],
      },
    ],
  },
  privacidad: {
    label: 'Política de privacidad',
    title: 'Política de privacidad y protección de datos',
    updated: 'Referencia conforme a la Ley N.° 29733 · Perú',
    sections: [
      {
        title: '1. Marco referencial peruano',
        body: [
          'Esta política ilustra cómo Luvox Pet trataría la información personal de acuerdo con la Ley N.° 29733, Ley de Protección de Datos Personales del Perú, y su Reglamento aprobado por Decreto Supremo N.° 003-2013-JUS.',
          'En esta versión de demostración en modo local, toda la información ingresada se guarda únicamente en el almacenamiento local (localStorage) de tu propio navegador y no se transmite a servidores externos.',
        ],
      },
      {
        title: '2. Qué datos recogemos y para qué los usamos',
        body: [
          'Recogemos únicamente datos operativos: nombre, celular de contacto (+51), distrito y dirección para simular despachos en Lima, correo electrónico cuando corresponde (como en el Libro de Reclamaciones), y datos estéticos de tu mascota (nombre, especie, raza, talla y preferencias de manejo sin incluir datos médicos).',
          'Los comprobantes de pago adjuntados en modo demo solo leen el nombre del archivo y generan una vista previa local en tu navegador; no se suben a la nube.',
        ],
      },
      {
        title: '3. Conversaciones, privacidad y entrenamiento de modelos',
        body: [
          'Cualquier consulta, nota de entrega o chat de atención registrado en la plataforma se utiliza exclusivamente para gestionar tu pedido, reserva o reclamo. Los chats y textos enviados no se usan para entrenar modelos de inteligencia artificial.',
        ],
      },
      {
        title: '4. Derechos ARCO',
        body: [
          'En cualquier momento puedes eliminar tus datos de prueba usando el botón «Restablecer demo» ubicado al pie de la página o borrando el almacenamiento local de tu navegador.',
        ],
      },
    ],
  },
  cambios: {
    label: 'Cambios y devoluciones',
    title: 'Lineamientos de cambios, devoluciones y reprogramación',
    updated: 'Lineamientos referenciales · Lima, Perú',
    sections: [
      {
        title: '1. Cambios de accesorios y prendas',
        body: [
          'Para arneses, collares, camas y accesorios sin uso, con etiquetas intactas y empaque original, se contemplan cambios de talla dentro de los 7 días calendario posteriores a la entrega.',
        ],
      },
      {
        title: '2. Alimentos, snacks e higiene',
        body: [
          'Por seguridad alimentaria y cuidado de las mascotas, los sacos de alimento y snacks deben conservar su sello de fábrica cerrado y sin perforaciones para aplicar un cambio o devolución.',
        ],
      },
      {
        title: '3. Reprogramación de citas de grooming',
        body: [
          'Las citas reservadas admiten 15 minutos de tolerancia en llegada y pueden reprogramarse sin costo avisando con al menos 4 horas de anticipación. Si una cita queda pendiente de adelanto, puedes cancelarla directamente desde la pestaña «Mis citas» en tu cuenta.',
        ],
      },
    ],
  },
};

export default function LegalPage({ doc }: { doc: LegalDocKind }) {
  const content = LEGAL_CONTENT[doc];

  return (
    <section className="bg-base py-12 sm:py-16 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8">
        <div className="mx-auto max-w-3xl space-y-8">
          <div className="space-y-3">
            <SectionLabel index="08" label={content.label} />
            <h1
              className="font-display font-semibold text-ink"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              {content.title}
            </h1>
            <p className="font-mono text-xs text-ink-soft">{content.updated}</p>
          </div>

          {/* Aviso visible obligatorio */}
          <Card tone="durazno" className="p-5 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-ink shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm font-medium text-ink">
              Texto de demostración; no constituye asesoría legal.
            </p>
          </Card>

          <Card className="p-6 sm:p-9 space-y-7">
            {content.sections.map((section) => (
              <section key={section.title} className="space-y-2.5 border-b border-border/70 pb-6 last:border-none last:pb-0">
                <h2 className="font-display text-xl font-semibold text-ink">
                  {section.title}
                </h2>
                {section.body.map((p, idx) => (
                  <p key={idx} className="text-sm sm:text-base text-ink-soft leading-relaxed">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap gap-4 text-sm font-medium text-primary">
              <Link to="/legal/terminos" className="hover:underline underline-offset-4">
                Términos
              </Link>
              <Link to="/legal/privacidad" className="hover:underline underline-offset-4">
                Privacidad
              </Link>
              <Link to="/legal/cambios" className="hover:underline underline-offset-4">
                Cambios
              </Link>
            </div>

            <Button to="/libro-de-reclamaciones" variant="outline">
              Ir al Libro de Reclamaciones
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
