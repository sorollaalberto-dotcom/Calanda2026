/**
 * Recibe los envíos de los formularios de la web y los añade como fila en la
 * hoja de cálculo. Se despliega como "Aplicación web" (ver README.md).
 *
 * - Pedidos de camiseta (index.html): hoja "Camisetas" + correo de confirmación.
 * - Respuestas del sorteo (sorteo.html): hoja "Respuestas".
 */
function doPost(e) {
  const datos = e.parameter;

  if (datos.tipo === 'camiseta') {
    const pedido = {
      nombre: limpio(datos.nombre_solo || datos.nombre) || '(sin nombre)',
      apellidos: limpio(datos.apellidos),
      talla: limpio(datos.talla),
      movil: limpio(datos.movil),
      correo: limpio(datos.correo).toLowerCase()
    };

    hojaCamisetas().appendRow([
      new Date(),
      comoTexto(pedido.nombre),
      comoTexto(pedido.apellidos),
      comoTexto(pedido.talla),
      comoTexto(pedido.movil),
      comoTexto(pedido.correo)
    ]);

    // Si el correo falla, el pedido ya está guardado en la hoja.
    try {
      enviarConfirmacion(pedido);
    } catch (err) {
      console.error('No se pudo enviar el correo a ' + pedido.correo + ': ' + err);
    }

    return ContentService.createTextOutput('OK');
  }

  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Respuestas')
    || crearHojaRespuestas();

  hoja.appendRow([
    new Date(),
    datos.nombre || '(sin nombre)',
    datos.asiste || '',
    datos.cena || ''
  ]);

  return ContentService.createTextOutput('OK');
}

function enviarConfirmacion(pedido) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(pedido.correo)) return;

  MailApp.sendEmail({
    to: pedido.correo,
    name: 'La Sobremesa',
    subject: 'Tu camiseta de La Sobremesa · Pedido recibido',
    body: textoCorreo(pedido),
    htmlBody: htmlCorreo(pedido)
  });
}

function textoCorreo(p) {
  return 'Hola ' + p.nombre + ',\n\n' +
    'Hemos recibido tu pedido de la camiseta de La Sobremesa.\n\n' +
    'Nombre: ' + p.nombre + ' ' + p.apellidos + '\n' +
    'Talla: ' + p.talla + '\n' +
    'Móvil: ' + p.movil + '\n\n' +
    'Te escribiremos por WhatsApp para confirmar el pedido y quedar para la entrega.\n\n' +
    'Recuperemos la esencia.\n' +
    'La Sobremesa · @lasobremesa.event';
}

function htmlCorreo(p) {
  const verde = '#173425';
  const crema = '#F0DDB8';
  const ambar = '#C9954B';
  const serif = "'Playfair Display',Georgia,'Times New Roman',serif";
  const sans = "'Helvetica Neue',Helvetica,Arial,sans-serif";

  function fila(etiqueta, valor) {
    return '<tr>' +
      '<td style="padding:14px 0;border-top:1px solid rgba(240,221,184,.18);font:400 11px/1.4 ' + sans + ';letter-spacing:.22em;color:' + ambar + ';text-transform:uppercase;">' + etiqueta + '</td>' +
      '<td align="right" style="padding:14px 0;border-top:1px solid rgba(240,221,184,.18);font:400 16px/1.4 ' + sans + ';color:' + crema + ';">' + escapar(valor) + '</td>' +
      '</tr>';
  }

  return '<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="margin:0;padding:0;background:#0F1F17;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0F1F17;">' +
    '<tr><td align="center" style="padding:32px 16px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:' + verde + ';border-radius:20px;">' +

    '<tr><td align="center" style="padding:44px 36px 8px;">' +
    '<div style="font:400 12px/1 ' + sans + ';letter-spacing:.42em;color:' + crema + ';">LA SOBREMESA</div>' +
    '<div style="width:40px;height:1px;background:' + ambar + ';margin:22px auto 0;"></div>' +
    '</td></tr>' +

    '<tr><td align="center" style="padding:26px 36px 6px;">' +
    '<div style="font:italic 400 34px/1.15 ' + serif + ';color:' + crema + ';">Pedido recibido.</div>' +
    '<div style="font:italic 400 22px/1.3 ' + serif + ';color:' + ambar + ';margin-top:6px;">Gracias, ' + escapar(p.nombre) + '.</div>' +
    '</td></tr>' +

    '<tr><td style="padding:22px 36px 6px;font:300 16px/1.6 ' + sans + ';color:rgba(240,221,184,.78);text-align:center;">' +
    'Ya tenemos apuntada tu camiseta de La Sobremesa. Estos son los datos de tu pedido:' +
    '</td></tr>' +

    '<tr><td style="padding:18px 36px 4px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
    fila('Nombre', p.nombre + ' ' + p.apellidos) +
    fila('Talla', p.talla) +
    fila('Móvil', p.movil) +
    '</table>' +
    '<div style="border-top:1px solid rgba(240,221,184,.18);"></div>' +
    '</td></tr>' +

    '<tr><td style="padding:24px 36px 8px;">' +
    '<div style="background:rgba(240,221,184,.07);border-radius:14px;padding:18px 20px;font:300 15px/1.55 ' + sans + ';color:' + crema + ';text-align:center;">' +
    'Te escribiremos por <strong style="font-weight:500;color:' + ambar + ';">WhatsApp</strong> para confirmar el pedido y quedar para la entrega.' +
    '</div>' +
    '</td></tr>' +

    '<tr><td align="center" style="padding:30px 36px 12px;font:italic 400 19px/1.4 ' + serif + ';color:rgba(240,221,184,.8);">' +
    'Recuperemos la esencia.' +
    '</td></tr>' +

    '<tr><td align="center" style="padding:6px 36px 44px;">' +
    '<a href="https://www.instagram.com/lasobremesa.event/" style="display:inline-block;padding:10px 20px;border:1px solid rgba(240,221,184,.25);border-radius:999px;font:400 13px/1 ' + sans + ';letter-spacing:.06em;color:' + crema + ';text-decoration:none;">@lasobremesa.event</a>' +
    '</td></tr>' +

    '</table>' +
    '<div style="padding:18px 16px 0;font:400 11px/1.5 ' + sans + ';color:rgba(240,221,184,.4);text-align:center;">' +
    'Recibes este correo porque has pedido una camiseta en la web de La Sobremesa.' +
    '</div>' +
    '</td></tr></table></body></html>';
}

// Ejecútala una vez desde el editor (botón "Ejecutar") para dar permiso al
// script de enviar correos y recibir un ejemplo en tu propia bandeja.
function probarCorreo() {
  enviarConfirmacion({
    nombre: 'Prueba',
    apellidos: 'La Sobremesa',
    talla: 'M',
    movil: '600 000 000',
    correo: Session.getEffectiveUser().getEmail()
  });
}

function limpio(valor) {
  return String(valor || '').trim();
}

function escapar(valor) {
  return String(valor || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Guarda el valor como texto tal cual: así el "+34" del móvil no se toma
// por una fórmula y nadie puede colar una fórmula desde el formulario.
function comoTexto(valor) {
  const v = limpio(valor);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function hojaCamisetas() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName('Camisetas');
  if (!hoja) {
    hoja = libro.insertSheet('Camisetas');
    hoja.appendRow(['Fecha', 'Nombre', 'Apellidos', 'Talla', 'Móvil', 'Correo']);
    hoja.setFrozenRows(1);
    hoja.getRange('E:E').setNumberFormat('@');
  } else if (!hoja.getRange('F1').getValue()) {
    hoja.getRange('F1').setValue('Correo');
  }
  return hoja;
}

function crearHojaRespuestas() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = libro.insertSheet('Respuestas');
  hoja.appendRow(['Fecha', 'Nombre', '¿Asiste?', '¿Se queda a cenar?']);
  hoja.setFrozenRows(1);
  return hoja;
}
