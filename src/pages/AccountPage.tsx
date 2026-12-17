import { useState, type FormEvent } from 'react';
import {
  Calendar,
  LogOut,
  Package,
  PawPrint,
  Pencil,
  Plus,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { cn, formatSoles } from '@/src/lib/format';
import { formatLimaDateTimeLabel } from '@/src/lib/limaTime';
import {
  cancelAppointment,
  deletePet,
  getGroomers,
  getGroomingServices,
  getPetSizeOptions,
  GroomingServiceError,
  listAppointmentsByOwner,
  listPetsByOwner,
  savePet,
} from '@/src/services/groomingService';
import { orderService } from '@/src/services/orderService';
import { useAuthStore } from '@/src/store/authStore';
import { useToastStore } from '@/src/store/toastStore';
import type {
  AppointmentStatus,
  OrderStatus,
  Pet,
  PetSize,
  SpeciesCode,
} from '@/src/types/domain';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Pill } from '@/src/components/ui/Pill';
import { SectionLabel } from '@/src/components/ui/SectionLabel';

type AccountTab = 'pets' | 'orders' | 'appointments' | 'profile';

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: 'Pendiente de pago',
  payment_review: 'En revisión',
  confirmed: 'Confirmado',
  preparing: 'Preparando',
  shipped: 'En camino',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

const APPT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending_payment: 'Pendiente de adelanto',
  payment_review: 'Comprobante en revisión',
  confirmed: 'Confirmada',
  completed: 'Atendida',
  cancelled: 'Cancelada',
  no_show: 'No asistió',
};

export default function AccountPage() {
  const user = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const logout = useAuthStore((state) => state.logout);
  const showToast = useToastStore((state) => state.showToast);

  const [activeTab, setActiveTab] = useState<AccountTab>('pets');
  const [refreshTick, setRefreshTick] = useState(0);

  // Estado formulario mascota
  const [editingPetId, setEditingPetId] = useState<string | null>(null);
  const [petFormOpen, setPetFormOpen] = useState(false);
  const [petName, setPetName] = useState('');
  const [petSpecies, setPetSpecies] = useState<SpeciesCode>('dog');
  const [petBreed, setPetBreed] = useState('');
  const [petSize, setPetSize] = useState<PetSize>('M');
  const [petCoat, setPetCoat] = useState('');
  const [petBirthdate, setPetBirthdate] = useState('');
  const [petCareNotes, setPetCareNotes] = useState('');
  const [petGroomWeeks, setPetGroomWeeks] = useState('4');
  const [petFormError, setPetFormError] = useState<string | null>(null);

  // Estado formulario perfil
  const [profileName, setProfileName] = useState(user?.name ?? '');
  const [profilePhone, setProfilePhone] = useState(user?.phone ?? '');
  const [profileError, setProfileError] = useState<string | null>(null);

  if (!user) return null;

  // refreshTick fuerza relectura tras mutaciones locales
  void refreshTick;
  const pets = listPetsByOwner(user.id);
  const orders = orderService.listOrdersByOwner(user.id);
  const appointments = listAppointmentsByOwner(user.id);
  const services = getGroomingServices();
  const groomers = getGroomers();
  const sizeOptions = getPetSizeOptions();

  const openNewPetForm = () => {
    setEditingPetId(null);
    setPetName('');
    setPetSpecies('dog');
    setPetBreed('');
    setPetSize('M');
    setPetCoat('');
    setPetBirthdate('');
    setPetCareNotes('');
    setPetGroomWeeks('4');
    setPetFormError(null);
    setPetFormOpen(true);
  };

  const openEditPetForm = (pet: Pet) => {
    setEditingPetId(pet.id);
    setPetName(pet.name);
    setPetSpecies(pet.species);
    setPetBreed(pet.breed);
    setPetSize(pet.size);
    setPetCoat(pet.coat);
    setPetBirthdate(pet.birthdate);
    setPetCareNotes(pet.careNotes);
    setPetGroomWeeks(String(pet.groomEveryWeeks));
    setPetFormError(null);
    setPetFormOpen(true);
  };

  const handleSavePet = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPetFormError(null);

    try {
      savePet(
        user.id,
        {
          name: petName,
          species: petSpecies,
          breed: petBreed,
          size: petSize,
          coat: petCoat,
          birthdate: petBirthdate,
          careNotes: petCareNotes,
          groomEveryWeeks: Number.parseInt(petGroomWeeks, 10) || 4,
        },
        editingPetId ?? undefined,
      );
      showToast(
        editingPetId ? 'Ficha de mascota actualizada.' : 'Mascota agregada a tu cuenta.',
        'success',
      );
      setPetFormOpen(false);
      setEditingPetId(null);
      setRefreshTick((t) => t + 1);
    } catch (error) {
      if (error instanceof GroomingServiceError) {
        setPetFormError(error.message);
      } else {
        setPetFormError('No pudimos guardar la ficha.');
      }
    }
  };

  const handleDeletePet = (pet: Pet) => {
    deletePet(pet.id, user.id);
    showToast(`Se quitó la ficha de ${pet.name}.`, 'info');
    setRefreshTick((t) => t + 1);
  };

  const handleCancelAppointment = (code: string) => {
    try {
      cancelAppointment(code, user.id);
      showToast(`Cita ${code} cancelada. El horario volvió a quedar libre.`, 'info');
      setRefreshTick((t) => t + 1);
    } catch (error) {
      if (error instanceof GroomingServiceError) {
        showToast(error.message, 'warning');
      }
    }
  };

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileError(null);

    if (profileName.trim().length < 2) {
      setProfileError('Ingresa tu nombre completo (mínimo 2 caracteres).');
      return;
    }
    if (!/^9\d{8}$/.test(profilePhone.trim())) {
      setProfileError('Ingresa un celular peruano de 9 dígitos que empiece en 9.');
      return;
    }

    updateProfile(profileName, profilePhone);
    showToast('Perfil demo actualizado.', 'success');
  };

  const tabs: { id: AccountTab; label: string; count?: number; icon: typeof PawPrint }[] = [
    { id: 'pets', label: 'Mis mascotas', count: pets.length, icon: PawPrint },
    { id: 'orders', label: 'Mis pedidos', count: orders.length, icon: Package },
    { id: 'appointments', label: 'Mis citas', count: appointments.length, icon: Calendar },
    { id: 'profile', label: 'Perfil', icon: User },
  ];

  return (
    <section className="bg-base py-10 sm:py-14 md:py-18">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-8 space-y-8">
        {/* Cabecera de cuenta */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <SectionLabel index="06" label="Mi cuenta" />
            <div className="flex flex-wrap items-center gap-3">
              <h1
                className="font-display font-semibold text-ink"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Hola, {user.name}
              </h1>
              <Pill variant="lila">{user.label}</Pill>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => {
              logout();
              showToast('Sesión demo cerrada.', 'info');
            }}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar sesión
          </Button>
        </div>

        {/* Pestañas accesibles */}
        <div
          role="tablist"
          aria-label="Secciones de mi cuenta"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer',
                  selected
                    ? 'bg-ink text-surface'
                    : 'bg-surface border border-border text-ink-soft hover:text-ink',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' ? (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 font-mono text-xs tabular-nums',
                      selected ? 'bg-white/20 text-white' : 'bg-base text-ink-soft',
                    )}
                  >
                    {tab.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* PANEL 1: MIS MASCOTAS */}
        {activeTab === 'pets' ? (
          <div
            role="tabpanel"
            id="panel-pets"
            aria-labelledby="tab-pets"
            className="space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-ink-soft">
                Guarda las fichas de tus mascotas para autorrellenar sus datos al reservar grooming.
              </p>
              <Button onClick={openNewPetForm}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Agregar mascota
              </Button>
            </div>

            {petFormOpen ? (
              <Card tone="surface" className="p-6 sm:p-7">
                <form onSubmit={handleSavePet} className="space-y-5">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <h2 className="font-display text-xl font-semibold text-ink">
                      {editingPetId ? 'Editar ficha de mascota' : 'Nueva mascota'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setPetFormOpen(false)}
                      className="text-xs font-mono text-ink-soft hover:text-ink underline underline-offset-4 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>

                  {petFormError ? (
                    <p role="alert" className="rounded-xl bg-error/10 p-3 text-sm text-error">
                      {petFormError}
                    </p>
                  ) : null}

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label htmlFor="pet-name" className="block text-sm font-medium text-ink mb-1">
                        Nombre <span className="text-error">*</span>
                      </label>
                      <input
                        id="pet-name"
                        type="text"
                        required
                        value={petName}
                        onChange={(e) => setPetName(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-border bg-base px-3.5 text-sm text-ink"
                      />
                    </div>

                    <div>
                      <label htmlFor="pet-species" className="block text-sm font-medium text-ink mb-1">
                        Especie
                      </label>
                      <select
                        id="pet-species"
                        value={petSpecies}
                        onChange={(e) => setPetSpecies(e.target.value as SpeciesCode)}
                        className="w-full min-h-[44px] rounded-xl border border-border bg-base px-3.5 text-sm text-ink"
                      >
                        <option value="dog">Perro</option>
                        <option value="cat">Gato</option>
                        <option value="small">Mascota pequeña</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="pet-breed" className="block text-sm font-medium text-ink mb-1">
                        Raza <span className="text-error">*</span>
                      </label>
                      <input
                        id="pet-breed"
                        type="text"
                        required
                        value={petBreed}
                        onChange={(e) => setPetBreed(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-border bg-base px-3.5 text-sm text-ink"
                      />
                    </div>

                    <div>
                      <label htmlFor="pet-size" className="block text-sm font-medium text-ink mb-1">
                        Talla
                      </label>
                      <select
                        id="pet-size"
                        value={petSize}
                        onChange={(e) => setPetSize(e.target.value as PetSize)}
                        className="w-full min-h-[44px] rounded-xl border border-border bg-base px-3.5 text-sm text-ink"
                      >
                        {sizeOptions.map((opt) => (
                          <option key={opt.size} value={opt.size}>
                            {opt.label} ({opt.size})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="pet-coat" className="block text-sm font-medium text-ink mb-1">
                        Tipo de pelaje <span className="text-error">*</span>
                      </label>
                      <input
                        id="pet-coat"
                        type="text"
                        required
                        value={petCoat}
                        onChange={(e) => setPetCoat(e.target.value)}
                        placeholder="Ej. Rizado fino, corto denso..."
                        className="w-full min-h-[44px] rounded-xl border border-border bg-base px-3.5 text-sm text-ink"
                      />
                    </div>

                    <div>
                      <label htmlFor="pet-weeks" className="block text-sm font-medium text-ink mb-1">
                        Frecuencia de baño (semanas)
                      </label>
                      <input
                        id="pet-weeks"
                        type="number"
                        min={1}
                        max={26}
                        value={petGroomWeeks}
                        onChange={(e) => setPetGroomWeeks(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-border bg-base px-3.5 text-sm text-ink"
                      />
                    </div>

                    <div>
                      <label htmlFor="pet-birth" className="block text-sm font-medium text-ink mb-1">
                        Fecha de nacimiento (opcional)
                      </label>
                      <input
                        id="pet-birth"
                        type="date"
                        value={petBirthdate}
                        onChange={(e) => setPetBirthdate(e.target.value)}
                        className="w-full min-h-[44px] rounded-xl border border-border bg-base px-3.5 text-sm text-ink"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="pet-notes" className="block text-sm font-medium text-ink mb-1">
                        Preferencias de cuidado
                      </label>
                      <textarea
                        id="pet-notes"
                        rows={2}
                        maxLength={500}
                        value={petCareNotes}
                        onChange={(e) => setPetCareNotes(e.target.value)}
                        aria-describedby="pet-notes-hint"
                        className="w-full rounded-xl border border-border bg-base p-3.5 text-sm text-ink"
                      />
                      <p id="pet-notes-hint" className="mt-1 text-xs text-ink-soft">
                        No incluyas datos médicos (máx. 500 caracteres).
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3">
                    <Button type="button" variant="outline" onClick={() => setPetFormOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit">Guardar ficha</Button>
                  </div>
                </form>
              </Card>
            ) : null}

            {pets.length === 0 ? (
              <Card tone="lila" className="p-8 text-center space-y-3">
                <p className="font-display text-lg font-semibold text-ink">
                  Aún no guardas mascotas en esta cuenta
                </p>
                <p className="text-sm text-ink-soft">
                  Agrega una ficha para reservar baños más rápido.
                </p>
              </Card>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {pets.map((pet) => (
                  <Card key={pet.id} className="p-6 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-xl font-semibold text-ink">
                            {pet.name}
                          </h3>
                          <Pill variant="menta">Talla {pet.size}</Pill>
                        </div>
                        <p className="mt-1 text-sm text-ink-soft">
                          {pet.breed} · {pet.coat}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditPetForm(pet)}
                          aria-label={`Editar ficha de ${pet.name}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-base hover:text-primary cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePet(pet)}
                          aria-label={`Eliminar ficha de ${pet.name}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:bg-base hover:text-error cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs font-mono text-ink-soft">
                      Baño recomendado cada {pet.groomEveryWeeks} semanas
                    </p>

                    {pet.careNotes ? (
                      <p className="rounded-xl bg-base p-3 text-sm text-ink-soft">
                        {pet.careNotes}
                      </p>
                    ) : null}

                    <Button to={`/grooming?talla=${pet.size}`} variant="outline" size="sm">
                      Reservar baño para {pet.name}
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* PANEL 2: MIS PEDIDOS */}
        {activeTab === 'orders' ? (
          <div
            role="tabpanel"
            id="panel-orders"
            aria-labelledby="tab-orders"
            className="space-y-4"
          >
            {orders.length === 0 ? (
              <Card tone="durazno" className="p-8 text-center space-y-4">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Todavía no registras pedidos con esta cuenta
                </h2>
                <p className="text-sm text-ink-soft">
                  Cualquier compra que confirmes mientras tengas sesión iniciada aparecerá aquí.
                </p>
                <Button to="/tienda">Ir a la tienda</Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <Card key={order.id} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-display text-lg font-semibold text-ink">
                          Pedido {order.code}
                        </span>
                        <Pill variant={order.status === 'cancelled' ? 'neutral' : 'lila'}>
                          {ORDER_STATUS_LABELS[order.status]}
                        </Pill>
                      </div>
                      <p className="text-sm text-ink-soft">
                        {order.items.length} artículo(s) · Entrega en {order.district} ·{' '}
                        <strong className="font-mono text-ink tabular-nums">
                          {formatSoles(order.totalCents)}
                        </strong>
                      </p>
                    </div>
                    <Button to={`/pedido/${order.code}`} variant="outline">
                      Ver detalle
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* PANEL 3: MIS CITAS */}
        {activeTab === 'appointments' ? (
          <div
            role="tabpanel"
            id="panel-appointments"
            aria-labelledby="tab-appointments"
            className="space-y-4"
          >
            {appointments.length === 0 ? (
              <Card tone="menta" className="p-8 text-center space-y-4">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Sin citas asociadas todavía
                </h2>
                <Button to="/grooming">Agendar primer baño</Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {appointments.map((appt) => {
                  const srv = services.find((s) => s.id === appt.serviceId);
                  const groomer = groomers.find((g) => g.id === appt.groomerId);
                  return (
                    <Card
                      key={appt.id}
                      className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-display text-lg font-semibold text-ink">
                            {appt.code} · {appt.petName}
                          </span>
                          <Pill variant={appt.status === 'cancelled' ? 'neutral' : 'menta'}>
                            {APPT_STATUS_LABELS[appt.status]}
                          </Pill>
                        </div>
                        <p className="text-sm text-ink-soft">
                          {srv?.name ?? appt.serviceId} con {groomer?.name ?? appt.groomerId}
                        </p>
                        <p className="font-mono text-xs text-ink-soft">
                          {formatLimaDateTimeLabel(appt.startsAt)} · Total{' '}
                          {formatSoles(appt.totalCents)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {appt.status === 'pending_payment' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancelAppointment(appt.code)}
                          >
                            <XCircle className="h-4 w-4 text-error" aria-hidden="true" />
                            Cancelar cita
                          </Button>
                        ) : null}
                        <Button to={`/cita/${appt.code}`} variant="secondary" size="sm">
                          Ver cita
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}

        {/* PANEL 4: PERFIL */}
        {activeTab === 'profile' ? (
          <div
            role="tabpanel"
            id="panel-profile"
            aria-labelledby="tab-profile"
            className="max-w-xl"
          >
            <Card className="p-6 sm:p-7">
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <h2 className="font-display text-xl font-semibold text-ink">
                  Datos de tu perfil demo
                </h2>

                {profileError ? (
                  <p role="alert" className="rounded-xl bg-error/10 p-3 text-sm text-error">
                    {profileError}
                  </p>
                ) : null}

                <div>
                  <label htmlFor="profile-name" className="block text-sm font-medium text-ink mb-1.5">
                    Nombre completo
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-border bg-base px-4 text-sm text-ink"
                  />
                </div>

                <div>
                  <label htmlFor="profile-phone" className="block text-sm font-medium text-ink mb-1.5">
                    Celular (Perú)
                  </label>
                  <div className="flex items-center rounded-xl border border-border bg-base overflow-hidden">
                    <span className="px-3.5 py-2.5 font-mono text-xs text-ink-soft border-r border-border bg-surface">
                      +51
                    </span>
                    <input
                      id="profile-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={9}
                      value={profilePhone}
                      onChange={(e) =>
                        setProfilePhone(e.target.value.replace(/\D/g, '').slice(0, 9))
                      }
                      className="w-full min-h-[44px] bg-transparent px-3.5 font-mono text-sm text-ink"
                    />
                  </div>
                </div>

                <Button type="submit">Guardar cambios</Button>
              </form>
            </Card>
          </div>
        ) : null}
      </div>
    </section>
  );
}
