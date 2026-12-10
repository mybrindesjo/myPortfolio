import { useEffect, useRef } from 'react'
import { useSettings } from '../../context/settings.tsx'
import { useGoHome } from '../../hooks/useGoHome.ts'
import Icon from '../ui/Icon.tsx'
import SettingsFields from './SettingsFields.tsx'

// Inställningar på mobil: ett blad nerifrån, öppnat från fliken Inställningar.
// <dialog> med showModal() gör sidan bakom inert, fångar fokus och stängs med Esc.
export default function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, setTour } = useSettings()
  const goHome = useGoHome()
  const ref = useRef<HTMLDialogElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      returnTo.current = document.activeElement as HTMLElement | null
      d.showModal()
      d.querySelector<HTMLElement>('input:checked')?.focus() // första gruppens valda alternativ
    } else if (!open && d.open) {
      d.close()
    }
  }, [open])

  // Stängd på något sätt (Esc, Stäng, klick bredvid): fokus tillbaka till fliken.
  // Syns inte fliken längre (fönstret har blivit brett eller lågt) går fokus till profilknappen,
  // menyknappen (inställningarna ligger då i menyn, #96) eller sidan.
  const onDialogClose = () => {
    onClose()
    setTimeout(() => {
      const shown = (el: Element | null) => el?.isConnected && el.checkVisibility?.({ visibilityProperty: true })
      const target = [returnTo.current, document.querySelector('.profile-btn'), document.querySelector('[data-tour="menu"]')].find(shown)
      ;((target ?? document.getElementById('main')) as HTMLElement | null)?.focus()
    }, 0)
  }

  const startTour = () => {
    ref.current?.close()
    goHome()
    setTimeout(() => setTour(true), 50)
  }

  return (
    <dialog
      ref={ref}
      className="settings-sheet"
      aria-labelledby="settings-sheet-title"
      onClose={onDialogClose}
      // Klick på bakgrunden (utanför bladet) stänger
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}
    >
      <div className="settings-sheet-head">
        <h2 id="settings-sheet-title">{t('Inställningar', 'Settings')}</h2>
        <button type="button" className="icon-btn" onClick={() => ref.current?.close()} data-tip={t('Stäng inställningarna', 'Close settings')}>
          <span className="sr-only">{t('Stäng inställningarna', 'Close settings')}</span>
          <Icon name="close" />
        </button>
      </div>
      {/* Valen finns bara i DOM:en när bladet är öppet – annars skulle radioknapparna dela namn med profilmenyns på desktop */}
      <div className="settings-sheet-body">
        {open && <SettingsFields onTour={startTour} />}
      </div>
    </dialog>
  )
}
