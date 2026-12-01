const voucherCopy = document.querySelector('[data-voucher-copy]');
const voucherPrint = document.querySelector('[data-voucher-print]');

if (voucherPrint && typeof window.print === 'function') {
    voucherPrint.hidden = false;
    voucherPrint.addEventListener('click', () => window.print());
}

if (voucherCopy && navigator.clipboard?.writeText) {
    const code = voucherCopy.querySelector('code');
    const button = voucherCopy.querySelector('[data-copy-button]');
    const status = voucherCopy.querySelector('[data-copy-status]');

    button.hidden = false;
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(code.textContent.trim());
            button.textContent = 'Código copiado';
            status.textContent = 'Código do ingresso copiado.';
        } catch {
            button.textContent = 'Copiar código';
            status.textContent = 'Selecione e copie o localizador manualmente.';
            const selection = window.getSelection();
            if (selection) {
                const range = document.createRange();
                range.selectNodeContents(code);
                selection.removeAllRanges();
                selection.addRange(range);
            }
        }
    });
}
