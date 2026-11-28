export function WhatsAppFab({ onClick }: { onClick: () => void }) {
  return <button className="whatsapp-fab" type="button" onClick={onClick} aria-label="Escribir por WhatsApp para recibir ayuda" title="¿Necesitas ayuda? Escríbenos por WhatsApp">
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 3.25A12.3 12.3 0 0 0 5.4 21.78L4 28l6.37-1.35A12.3 12.3 0 1 0 16 3.25Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M12.1 10.2c-.3-.68-.62-.7-.91-.71h-.78c-.27 0-.7.1-1.06.5-.37.4-1.4 1.37-1.4 3.35 0 1.97 1.43 3.87 1.63 4.13.2.27 2.76 4.43 6.82 6.02 3.37 1.31 4.06 1.05 4.79.98.73-.07 2.36-.96 2.7-1.9.34-.94.34-1.75.24-1.92-.1-.17-.37-.27-.77-.47-.41-.2-2.36-1.17-2.73-1.3-.37-.14-.64-.2-.91.2-.27.4-1.05 1.3-1.29 1.57-.24.27-.47.3-.88.1-.4-.2-1.7-.63-3.24-2-1.2-1.07-2-2.4-2.24-2.8-.24-.41-.03-.63.18-.83.18-.18.4-.47.61-.7.2-.24.27-.4.41-.67.13-.27.07-.5-.03-.7-.1-.2-.9-2.2-1.23-2.85Z" fill="currentColor" transform="translate(2 -1) scale(.86)"/>
    </svg>
  </button>
}
