import styles from './guest-panel-picker.module.css'

export type GuestPanelStyle = 'glass' | 'modern'

export function GuestPanelPicker({ value, onChange }: {
  value: GuestPanelStyle
  onChange: (style: GuestPanelStyle) => void
}) {
  return (
    <div className={styles.picker} role="group" aria-label="TV panel style">
      <span>TV panels</span>
      <div>
        {(['glass', 'modern'] as const).map(style => (
          <button key={style} type="button" aria-pressed={value === style} onClick={() => onChange(style)}>
            <i aria-hidden="true" />
            {style === 'glass' ? 'Glass' : 'Modern'}
          </button>
        ))}
      </div>
    </div>
  )
}
