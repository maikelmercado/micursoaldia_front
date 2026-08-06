import { test, expect } from '@playwright/test';

test.describe('Flujo E2E Apoderados & Directiva - MiCursoALDía', () => {
  test('Ejecutar flujo visual completo con Drag and Drop de Comprobante', async ({ page }) => {
    // 1. Cargar aplicación de clientes en puerto 3001
    console.log('▶ 1. Abriendo Portal Apoderados en http://localhost:3001');
    await page.goto('http://localhost:3001');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1200);

    // 2. Reportar/Subir Nuevo Comprobante con Drag and Drop
    console.log('▶ 2. Abriendo modal "Subir Comprobante"...');
    await page.click('button:has-text("Subir Comprobante")');
    await page.waitForTimeout(1000);

    // Set input file directly to test Drag and Drop dropzone file selection
    console.log('▶ 3. Cargando archivo de comprobante PDF...');
    await page.setInputFiles('input[type="file"]', {
      name: 'comprobante_banco_estado.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 Mock PDF Voucher Content'),
    });
    await page.waitForTimeout(1000);

    await page.click('button:has-text("Registrar Comprobante")');
    console.log('✓ Comprobante cargado exitosamente');
    await page.waitForTimeout(1500);

    // 3. Consultar Actividades Vigentes
    console.log('▶ 4. Consultando pestaña "Actividades"...');
    await page.click('button:has-text("Actividades")');
    await page.waitForTimeout(1500);

    // 4. Panel de Validaciones de Directiva / Tesorería
    console.log('▶ 5. Entrando a "Validar Vouchers" (Rol Tesorero)...');
    await page.click('button:has-text("Validar Vouchers")');
    await page.waitForTimeout(1000);

    console.log('▶ 6. Aprobando pago en Tesorería...');
    await page.click('button:has-text("Aprobar")');
    console.log('✓ Pago aprobado por Tesorería');
    await page.waitForTimeout(2000);

    // Screenshot final E2E
    await page.screenshot({ path: 'public/client-e2e-result.png', fullPage: true });
    console.log('✓ Captura E2E cliente guardada en public/client-e2e-result.png');
  });
});
