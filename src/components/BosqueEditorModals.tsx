import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  ShieldCheck,
  Trash2,
  Plus,
  Edit3,
  UserPlus,
  RotateCcw,
} from 'lucide-react';
import { Language } from '../types';
import { useAuth } from '../context/AuthContext';
import { AUTHORIZED_USER_EMAIL } from '../utils/imageCustomization';
import {
  CoachProfile,
  BosqueHeroContent,
  BosqueSectionHeading,
  DEFAULT_COACHES,
} from '../utils/bosqueCustomization';

export interface EditableActivityContent {
  id: string;
  titleEs: string;
  titleEn: string;
  scheduleEs: string;
  scheduleEn: string;
  levelEs: string;
  levelEn: string;
  leadCoach: string;
  summaryEs: string;
  summaryEn: string;
  focusEs: string[];
  focusEn: string[];
  gearEs: string;
  gearEn: string;
}

interface RestrictedNoticeProps {
  isEs: boolean;
  currentUserEmail: string;
  onClose: () => void;
}

const RestrictedNotice: React.FC<RestrictedNoticeProps> = ({
  isEs,
  currentUserEmail,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
    <div className="max-w-md w-full bg-[#0c1014] border border-red-500/60 rounded-2xl p-6 text-center space-y-4 font-mono-tactical">
      <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/40 text-red-400 mx-auto flex items-center justify-center">
        <X className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-bold text-white uppercase">
        {isEs ? 'ACCESO RESTRINGIDO' : 'RESTRICTED ACCESS'}
      </h3>
      <p className="text-xs text-gray-300 leading-relaxed">
        {isEs
          ? `Esta edición está autorizada únicamente para ${AUTHORIZED_USER_EMAIL}. Usuario actual: ${currentUserEmail}.`
          : `This editor is strictly authorized for ${AUTHORIZED_USER_EMAIL}. Current user: ${currentUserEmail}.`}
      </p>
      <button
        type="button"
        onClick={onClose}
        className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#1e262c] hover:bg-[#28333b] border border-gray-700 cursor-pointer"
      >
        {isEs ? 'CERRAR' : 'CLOSE'}
      </button>
    </div>
  </div>
);

interface BosqueCoachEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  coach: CoachProfile | null;
  isNew?: boolean;
  canDelete?: boolean;
  onSave: (coach: CoachProfile) => void;
  onDelete?: (coachId: string) => void;
  onOpenImageEditor?: (coach: CoachProfile) => void;
}

export const BosqueCoachEditorModal: React.FC<BosqueCoachEditorModalProps> = ({
  isOpen,
  onClose,
  language,
  coach,
  isNew = false,
  canDelete = false,
  onSave,
  onDelete,
  onOpenImageEditor,
}) => {
  const { isAuthorizedUser, currentUserEmail } = useAuth();
  const isEs = language === 'ES';

  const [form, setForm] = useState<CoachProfile>({
    id: '',
    name: '',
    defaultImage: DEFAULT_COACHES[0].defaultImage,
    roleEs: '',
    roleEn: '',
    specialtyEs: '',
    specialtyEn: '',
    experienceEs: '',
    experienceEn: '',
    bioEs: '',
    bioEn: '',
  });
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isOpen && coach) {
      setForm({ ...coach });
      setConfirmDelete(false);
    }
  }, [isOpen, coach]);

  if (!isOpen || !coach) return null;
  if (!isAuthorizedUser) {
    return (
      <RestrictedNotice
        isEs={isEs}
        currentUserEmail={currentUserEmail}
        onClose={onClose}
      />
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({
      ...form,
      name: form.name.trim(),
      roleEs: form.roleEs.trim() || form.roleEn.trim(),
      roleEn: form.roleEn.trim() || form.roleEs.trim(),
      specialtyEs: form.specialtyEs.trim() || form.specialtyEn.trim(),
      specialtyEn: form.specialtyEn.trim() || form.specialtyEs.trim(),
      experienceEs: form.experienceEs.trim() || form.experienceEn.trim(),
      experienceEn: form.experienceEn.trim() || form.experienceEs.trim(),
      bioEs: form.bioEs.trim() || form.bioEn.trim(),
      bioEn: form.bioEn.trim() || form.bioEs.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-2xl bg-[#0c1014] border border-[#e5b83b]/60 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col font-mono-tactical"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#232d34] bg-[#0f1418]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#e5b83b]/10 border border-[#e5b83b]/30 text-[#e5b83b]">
              {isNew ? <UserPlus className="w-5 h-5" /> : <Edit3 className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display-tactical font-bold text-base sm:text-lg text-white uppercase tracking-wider">
                  {isNew
                    ? isEs
                      ? 'AGREGAR NUEVO COACH'
                      : 'ADD NEW COACH'
                    : isEs
                    ? `EDITAR COACH // ${coach.name}`
                    : `EDIT COACH // ${coach.name}`}
                </h3>
                <span className="inline-flex items-center gap-1 bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40 text-[10px] px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" />
                  {AUTHORIZED_USER_EMAIL}
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                {isEs
                  ? 'Edita la información del perfil en Español e Inglés'
                  : 'Edit coach profile text in Spanish and English'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-[#1a2328] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex-1">
              <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                {isEs ? 'Nombre del Coach' : 'Coach Name'}
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="ej. Luis De La Rosa"
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>

            {!isNew && onOpenImageEditor && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenImageEditor(coach);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#1a2228] hover:bg-[#232d35] border border-[#e5b83b]/50 text-[#e5b83b] font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap"
              >
                {isEs ? 'Cambiar Foto' : 'Change Photo'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                {isEs ? 'Rol / Cargo (ES)' : 'Role / Title (ES)'}
              </label>
              <input
                type="text"
                value={form.roleEs}
                onChange={(e) => setForm((p) => ({ ...p, roleEs: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                {isEs ? 'Rol / Cargo (EN)' : 'Role / Title (EN)'}
              </label>
              <input
                type="text"
                value={form.roleEn}
                onChange={(e) => setForm((p) => ({ ...p, roleEn: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                {isEs ? 'Especialidades (ES)' : 'Specialties (ES)'}
              </label>
              <input
                type="text"
                value={form.specialtyEs}
                onChange={(e) => setForm((p) => ({ ...p, specialtyEs: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                {isEs ? 'Especialidades (EN)' : 'Specialties (EN)'}
              </label>
              <input
                type="text"
                value={form.specialtyEn}
                onChange={(e) => setForm((p) => ({ ...p, specialtyEn: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                {isEs ? 'Experiencia (ES)' : 'Experience (ES)'}
              </label>
              <input
                type="text"
                value={form.experienceEs}
                onChange={(e) => setForm((p) => ({ ...p, experienceEs: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                {isEs ? 'Experiencia (EN)' : 'Experience (EN)'}
              </label>
              <input
                type="text"
                value={form.experienceEn}
                onChange={(e) => setForm((p) => ({ ...p, experienceEn: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
              {isEs ? 'Biografía / Descripción (ES)' : 'Bio / Description (ES)'}
            </label>
            <textarea
              rows={3}
              value={form.bioEs}
              onChange={(e) => setForm((p) => ({ ...p, bioEs: e.target.value }))}
              className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl resize-none"
            />
          </div>

          <div>
            <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
              {isEs ? 'Biografía / Descripción (EN)' : 'Bio / Description (EN)'}
            </label>
            <textarea
              rows={3}
              value={form.bioEn}
              onChange={(e) => setForm((p) => ({ ...p, bioEn: e.target.value }))}
              className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl resize-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-[#232d34] bg-[#0f1418]">
          <div>
            {!isNew && canDelete && onDelete && (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(coach.id);
                      onClose();
                    }}
                    className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 cursor-pointer"
                  >
                    {isEs ? 'CONFIRMAR ELIMINAR' : 'CONFIRM DELETE'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-2 rounded-xl text-xs text-gray-400 hover:text-white cursor-pointer"
                  >
                    {isEs ? 'Cancelar' : 'Cancel'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-red-400 hover:bg-red-500/10 border border-red-500/30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isEs ? 'ELIMINAR COACH' : 'DELETE COACH'}</span>
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white border border-[#2a353c] cursor-pointer"
            >
              {isEs ? 'CANCELAR' : 'CANCEL'}
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-black bg-[#e5b83b] hover:bg-[#f3c64c] shadow-[0_0_15px_rgba(229,184,59,0.3)] cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isEs ? 'GUARDAR' : 'SAVE'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

interface BosqueHeroEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  hero: BosqueHeroContent;
  modalTitle?: string;
  onSave: (hero: BosqueHeroContent) => void;
  onReset: () => void;
}

export const BosqueHeroEditorModal: React.FC<BosqueHeroEditorModalProps> = ({
  isOpen,
  onClose,
  language,
  hero,
  modalTitle,
  onSave,
  onReset,
}) => {
  const { isAuthorizedUser, currentUserEmail } = useAuth();
  const isEs = language === 'ES';
  const [form, setForm] = useState<BosqueHeroContent>(hero);

  useEffect(() => {
    if (isOpen) setForm({ ...hero });
  }, [isOpen, hero]);

  if (!isOpen) return null;
  if (!isAuthorizedUser) {
    return (
      <RestrictedNotice
        isEs={isEs}
        currentUserEmail={currentUserEmail}
        onClose={onClose}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0c1014] border border-[#e5b83b]/60 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col font-mono-tactical">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#232d34] bg-[#0f1418]">
          <div className="flex items-center gap-2">
            <h3 className="font-display-tactical font-bold text-base sm:text-lg text-white uppercase tracking-wider">
              {modalTitle ||
                (isEs ? 'EDITAR PORTADA BOSQUE COLOMOS' : 'EDIT BOSQUE COLOMOS HERO')}
            </h3>
            <span className="inline-flex items-center gap-1 bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40 text-[10px] px-2 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3" />
              {AUTHORIZED_USER_EMAIL}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-[#1a2328] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Título Principal' : 'Main Title'}
              </label>
              <input
                type="text"
                value={form.titlePrefix}
                onChange={(e) => setForm((p) => ({ ...p, titlePrefix: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Palabra Destacada (Dorado)' : 'Highlighted Word (Gold)'}
              </label>
              <input
                type="text"
                value={form.titleHighlight}
                onChange={(e) => setForm((p) => ({ ...p, titleHighlight: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Subtítulo Superior (ES)' : 'Eyebrow Label (ES)'}
              </label>
              <input
                type="text"
                value={form.eyebrowEs}
                onChange={(e) => setForm((p) => ({ ...p, eyebrowEs: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Subtítulo Superior (EN)' : 'Eyebrow Label (EN)'}
              </label>
              <input
                type="text"
                value={form.eyebrowEn}
                onChange={(e) => setForm((p) => ({ ...p, eyebrowEn: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-300 font-bold mb-1 uppercase">
              {isEs ? 'Descripción (ES)' : 'Description (ES)'}
            </label>
            <textarea
              rows={3}
              value={form.descriptionEs}
              onChange={(e) => setForm((p) => ({ ...p, descriptionEs: e.target.value }))}
              className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl resize-none"
            />
          </div>

          <div>
            <label className="block text-gray-300 font-bold mb-1 uppercase">
              {isEs ? 'Descripción (EN)' : 'Description (EN)'}
            </label>
            <textarea
              rows={3}
              value={form.descriptionEn}
              onChange={(e) => setForm((p) => ({ ...p, descriptionEn: e.target.value }))}
              className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl resize-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-[#232d34] bg-[#0f1418]">
          <button
            type="button"
            onClick={() => {
              onReset();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-gray-400 hover:text-white border border-[#2a353c] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEs ? 'RESTAURAR' : 'RESET'}</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white border border-[#2a353c] cursor-pointer"
            >
              {isEs ? 'CANCELAR' : 'CANCEL'}
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(form);
                onClose();
              }}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-black bg-[#e5b83b] hover:bg-[#f3c64c] cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isEs ? 'GUARDAR' : 'SAVE'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface BosqueActivityEditorModalProps<T extends EditableActivityContent = EditableActivityContent> {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  activity: T | null;
  onSave: (activity: T) => void;
}

export function BosqueActivityEditorModal<T extends EditableActivityContent>({
  isOpen,
  onClose,
  language,
  activity,
  onSave,
}: BosqueActivityEditorModalProps<T>) {
  const { isAuthorizedUser, currentUserEmail } = useAuth();
  const isEs = language === 'ES';
  const [form, setForm] = useState<T | null>(null);

  useEffect(() => {
    if (isOpen && activity) {
      setForm({
        ...activity,
        focusEs: [...activity.focusEs],
        focusEn: [...activity.focusEn],
      });
    }
  }, [isOpen, activity]);

  if (!isOpen || !form) return null;
  if (!isAuthorizedUser) {
    return (
      <RestrictedNotice
        isEs={isEs}
        currentUserEmail={currentUserEmail}
        onClose={onClose}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0c1014] border border-[#e5b83b]/60 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col font-mono-tactical">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#232d34] bg-[#0f1418]">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display-tactical font-bold text-base sm:text-lg text-white uppercase tracking-wider">
              {isEs ? `EDITAR ACTIVIDAD // ${form.titleEs}` : `EDIT ACTIVITY // ${form.titleEn}`}
            </h3>
            <span className="inline-flex items-center gap-1 bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40 text-[10px] px-2 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3" />
              {AUTHORIZED_USER_EMAIL}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-[#1a2328] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Nombre (ES)' : 'Name (ES)'}
              </label>
              <input
                type="text"
                value={form.titleEs}
                onChange={(e) => setForm((p) => (p ? { ...p, titleEs: e.target.value } : p))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Nombre (EN)' : 'Name (EN)'}
              </label>
              <input
                type="text"
                value={form.titleEn}
                onChange={(e) => setForm((p) => (p ? { ...p, titleEn: e.target.value } : p))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Horario (ES)' : 'Schedule (ES)'}
              </label>
              <input
                type="text"
                value={form.scheduleEs}
                onChange={(e) => setForm((p) => (p ? { ...p, scheduleEs: e.target.value } : p))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Horario (EN)' : 'Schedule (EN)'}
              </label>
              <input
                type="text"
                value={form.scheduleEn}
                onChange={(e) => setForm((p) => (p ? { ...p, scheduleEn: e.target.value } : p))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Nivel (ES)' : 'Level (ES)'}
              </label>
              <input
                type="text"
                value={form.levelEs}
                onChange={(e) => setForm((p) => (p ? { ...p, levelEs: e.target.value } : p))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Nivel (EN)' : 'Level (EN)'}
              </label>
              <input
                type="text"
                value={form.levelEn}
                onChange={(e) => setForm((p) => (p ? { ...p, levelEn: e.target.value } : p))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                Coach
              </label>
              <input
                type="text"
                value={form.leadCoach}
                onChange={(e) => setForm((p) => (p ? { ...p, leadCoach: e.target.value } : p))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-300 font-bold mb-1 uppercase">
              {isEs ? 'Resumen (ES)' : 'Summary (ES)'}
            </label>
            <textarea
              rows={2}
              value={form.summaryEs}
              onChange={(e) => setForm((p) => (p ? { ...p, summaryEs: e.target.value } : p))}
              className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl resize-none"
            />
          </div>

          <div>
            <label className="block text-gray-300 font-bold mb-1 uppercase">
              {isEs ? 'Resumen (EN)' : 'Summary (EN)'}
            </label>
            <textarea
              rows={2}
              value={form.summaryEn}
              onChange={(e) => setForm((p) => (p ? { ...p, summaryEn: e.target.value } : p))}
              className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl resize-none"
            />
          </div>

          {/* Focus Bullets (active language editable directly + switcher) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-gray-300 font-bold uppercase">
                {isEs ? 'Puntos de Enfoque (ES / EN)' : 'Session Focus Points (ES / EN)'}
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm((p) =>
                    p
                      ? {
                          ...p,
                          focusEs: [...p.focusEs, 'Nuevo punto de enfoque'],
                          focusEn: [...p.focusEn, 'New focus point'],
                        }
                      : p
                  )
                }
                className="inline-flex items-center gap-1 text-[#e5b83b] hover:text-[#f3c64c] font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isEs ? 'Agregar Punto' : 'Add Point'}</span>
              </button>
            </div>

            {form.focusEs.map((_, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={form.focusEs[idx] || ''}
                  onChange={(e) =>
                    setForm((p) => {
                      if (!p) return p;
                      const next = [...p.focusEs];
                      next[idx] = e.target.value;
                      return { ...p, focusEs: next };
                    })
                  }
                  placeholder="ES"
                  className="sm:col-span-5 bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
                />
                <input
                  type="text"
                  value={form.focusEn[idx] || ''}
                  onChange={(e) =>
                    setForm((p) => {
                      if (!p) return p;
                      const next = [...p.focusEn];
                      next[idx] = e.target.value;
                      return { ...p, focusEn: next };
                    })
                  }
                  placeholder="EN"
                  className="sm:col-span-6 bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
                />
                {form.focusEs.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) =>
                        p
                          ? {
                              ...p,
                              focusEs: p.focusEs.filter((_, i) => i !== idx),
                              focusEn: p.focusEn.filter((_, i) => i !== idx),
                            }
                          : p
                      )
                    }
                    className="sm:col-span-1 p-2 text-gray-400 hover:text-red-400 cursor-pointer flex justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Equipo Sugerido (ES)' : 'Gear (ES)'}
              </label>
              <input
                type="text"
                value={form.gearEs}
                onChange={(e) => setForm((p) => (p ? { ...p, gearEs: e.target.value } : p))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Equipo Sugerido (EN)' : 'Gear (EN)'}
              </label>
              <input
                type="text"
                value={form.gearEn}
                onChange={(e) => setForm((p) => (p ? { ...p, gearEn: e.target.value } : p))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3.5 py-2.5 rounded-xl"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-4 border-t border-[#232d34] bg-[#0f1418]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white border border-[#2a353c] cursor-pointer"
          >
            {isEs ? 'CANCELAR' : 'CANCEL'}
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(form);
              onClose();
            }}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-black bg-[#e5b83b] hover:bg-[#f3c64c] cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>{isEs ? 'GUARDAR' : 'SAVE'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface BosqueSectionHeadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  heading: BosqueSectionHeading;
  modalTitle: string;
  includeSubtitle?: boolean;
  onSave: (heading: BosqueSectionHeading) => void;
}

export const BosqueSectionHeadingModal: React.FC<BosqueSectionHeadingModalProps> = ({
  isOpen,
  onClose,
  language,
  heading,
  modalTitle,
  includeSubtitle = false,
  onSave,
}) => {
  const { isAuthorizedUser, currentUserEmail } = useAuth();
  const isEs = language === 'ES';
  const [form, setForm] = useState<BosqueSectionHeading>(heading);

  useEffect(() => {
    if (isOpen) setForm({ ...heading });
  }, [isOpen, heading]);

  if (!isOpen) return null;
  if (!isAuthorizedUser) {
    return (
      <RestrictedNotice
        isEs={isEs}
        currentUserEmail={currentUserEmail}
        onClose={onClose}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-xl bg-[#0c1014] border border-[#e5b83b]/60 rounded-2xl shadow-2xl overflow-hidden font-mono-tactical">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#232d34] bg-[#0f1418]">
          <h3 className="font-display-tactical font-bold text-base text-white uppercase tracking-wider">
            {modalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-[#1a2328] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Etiqueta Superior (ES)' : 'Eyebrow (ES)'}
              </label>
              <input
                type="text"
                value={form.eyebrowEs}
                onChange={(e) => setForm((p) => ({ ...p, eyebrowEs: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Etiqueta Superior (EN)' : 'Eyebrow (EN)'}
              </label>
              <input
                type="text"
                value={form.eyebrowEn}
                onChange={(e) => setForm((p) => ({ ...p, eyebrowEn: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Título (ES)' : 'Title (ES)'}
              </label>
              <input
                type="text"
                value={form.titleEs}
                onChange={(e) => setForm((p) => ({ ...p, titleEs: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-gray-300 font-bold mb-1 uppercase">
                {isEs ? 'Título (EN)' : 'Title (EN)'}
              </label>
              <input
                type="text"
                value={form.titleEn}
                onChange={(e) => setForm((p) => ({ ...p, titleEn: e.target.value }))}
                className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
              />
            </div>
          </div>

          {includeSubtitle && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-300 font-bold mb-1 uppercase">
                  {isEs ? 'Subtítulo (ES)' : 'Subtitle (ES)'}
                </label>
                <input
                  type="text"
                  value={form.subtitleEs || ''}
                  onChange={(e) => setForm((p) => ({ ...p, subtitleEs: e.target.value }))}
                  className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-gray-300 font-bold mb-1 uppercase">
                  {isEs ? 'Subtítulo (EN)' : 'Subtitle (EN)'}
                </label>
                <input
                  type="text"
                  value={form.subtitleEn || ''}
                  onChange={(e) => setForm((p) => ({ ...p, subtitleEn: e.target.value }))}
                  className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-none text-gray-100 px-3 py-2 rounded-xl"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-4 border-t border-[#232d34] bg-[#0f1418]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white border border-[#2a353c] cursor-pointer"
          >
            {isEs ? 'CANCELAR' : 'CANCEL'}
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(form);
              onClose();
            }}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-black bg-[#e5b83b] hover:bg-[#f3c64c] cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>{isEs ? 'GUARDAR' : 'SAVE'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
