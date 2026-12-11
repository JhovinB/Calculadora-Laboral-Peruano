const UIT_VAL = 5500.0;
const RMV_VAL = 1230.0;
const ASIG_FAM_VAL = 123.0;

function fmtMoney(n) {
  return "S/ " + Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function esVacio(texto) {
  return texto === null || texto === undefined || String(texto).trim() === "";
}

function validarMonto(texto, nombreCampo) {
  if (esVacio(texto)) {
    return { valor: 0, valido: false, error: `El campo '${nombreCampo}' no puede estar vacío.` };
  }
  const limpio = String(texto).trim().replace(/,/g, "");
  const num = Number(limpio);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return { valor: 0, valido: false, error: `El campo '${nombreCampo}' contiene caracteres inválidos (solo se permiten números).` };
  }
  if (num < 0) {
    return { valor: 0, valido: false, error: `El campo '${nombreCampo}' no puede ser un valor negativo.` };
  }
  return { valor: num, valido: true, error: "" };
}

function validarEntero(texto, nombreCampo) {
  if (esVacio(texto)) {
    return { valor: 0, valido: false, error: `El campo '${nombreCampo}' no puede estar vacío.` };
  }
  const limpio = String(texto).trim();
  if (!/^-?\d+$/.test(limpio)) {
    return { valor: 0, valido: false, error: `El campo '${nombreCampo}' debe ser un número entero válido.` };
  }
  const num = parseInt(limpio, 10);
  if (num < 0) {
    return { valor: 0, valido: false, error: `El campo '${nombreCampo}' no puede ser negativo.` };
  }
  return { valor: num, valido: true, error: "" };
}

function parseDateISO(str) {
  if (!str) return null;
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDMY(dt) {
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const yyyy = dt.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function getRadioValue(name) {
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : null;
}

function calcMesesDiasInclusive(inicio, fin) {
  if (fin < inicio) return { meses: 0, dias: 0 };
  let meses = (fin.getFullYear() - inicio.getFullYear()) * 12 + (fin.getMonth() - inicio.getMonth());
  let aniv = new Date(inicio.getFullYear(), inicio.getMonth() + meses, inicio.getDate());
  if (aniv > fin) {
    meses -= 1;
    aniv = new Date(inicio.getFullYear(), inicio.getMonth() + meses, inicio.getDate());
  }
  const diaSiguiente = new Date(fin.getFullYear(), fin.getMonth(), fin.getDate() + 1);
  const anivSiguiente = new Date(inicio.getFullYear(), inicio.getMonth() + meses + 1, inicio.getDate());
  if (diaSiguiente.getTime() === anivSiguiente.getTime()) {
    return { meses: meses + 1, dias: 0 };
  }
  const dias = Math.round((fin - aniv) / 86400000) + 1;
  return { meses, dias };
}

/**
 *Whatsapp
 */
function mostrarBotonWhatsApp(contenedorId, montoFormateado) {
  const contenedor = document.getElementById(contenedorId);
  if (!contenedor) return;

  const ruta = window.location.pathname;
  let nombreCalculo = "mis beneficios laborales";
  let rutaPublica = "/";

  if (ruta.includes("gratificacion")) {
    nombreCalculo = "mi gratificación";
    rutaPublica = "/gratificacion/";
  } else if (ruta.includes("cts")) {
    nombreCalculo = "mi CTS";
    rutaPublica = "/cts/";
  } else if (ruta.includes("liquidacion")) {
    nombreCalculo = "mi liquidación";
    rutaPublica = "/liquidacion/";
  } else if (ruta.includes("sueldo-neto")) {
    nombreCalculo = "mi sueldo neto";
    rutaPublica = "/sueldo-neto/";
  } else if (ruta.includes("quinta-categoria")) {
    nombreCalculo = "mi impuesto de 5ta categoría";
    rutaPublica = "/quinta-categoria/";
  } else if (ruta.includes("horas-extras")) {
    nombreCalculo = "mis horas extras";
    rutaPublica = "/horas-extras/";
  }

  const baseUrl = window.location.protocol.startsWith("http")
    ? window.location.origin
    : "https://misbeneficiosperu.com";
  const urlFinal = baseUrl + rutaPublica;

  const mensaje = `Calculé ${nombreCalculo} en Mis Beneficios Perú y me sale *${montoFormateado}*. Calcula la tuya gratis aquí: ${urlFinal}`;
  const enlaceWhatsApp = `https://api.whatsapp.com/send?text=${encodeURIComponent(mensaje)}`;

  const btnExistente = contenedor.querySelector(".btn-whatsapp");
  if (btnExistente) {
    btnExistente.href = enlaceWhatsApp;
    return;
  }

  const btn = document.createElement("a");
  btn.className = "btn-whatsapp";
  btn.href = enlaceWhatsApp;
  btn.target = "_blank";
  btn.rel = "noopener noreferrer";
  btn.innerHTML = `
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 .5C7.44.5.5 7.44.5 16c0 2.73.71 5.4 2.07 7.75L.37 31.63l8.11-2.13A15.43 15.43 0 0 0 16 31.5c8.56 0 15.5-6.94 15.5-15.5S24.56.5 16 .5zm0 28.38c-2.41 0-4.78-.65-6.85-1.88l-.49-.29-4.81 1.26 1.28-4.69-.32-.51A12.83 12.83 0 0 1 3.12 16C3.12 8.9 8.9 3.12 16 3.12S28.88 8.9 28.88 16 23.1 28.88 16 28.88zm7.06-9.63c-.39-.19-2.29-1.13-2.64-1.26-.36-.13-.62-.19-.88.19-.26.39-1 1.26-1.23 1.52-.23.26-.45.29-.84.1-.39-.19-1.64-.6-3.12-1.92-1.15-1.03-1.93-2.3-2.16-2.69-.23-.39-.02-.6.17-.79.18-.18.39-.45.58-.68.19-.23.26-.39.39-.65.13-.26.06-.49-.03-.68-.1-.19-.88-2.12-1.2-2.9-.32-.76-.64-.66-.88-.67h-.75c-.26 0-.68.1-1.03.49-.36.39-1.36 1.33-1.36 3.24s1.39 3.76 1.58 4.02c.19.26 2.74 4.18 6.63 5.86.93.4 1.65.64 2.21.82.93.3 1.78.25 2.45.15.75-.11 2.29-.94 2.61-1.84.32-.9.32-1.68.23-1.84-.1-.16-.36-.26-.75-.45z"/>
    </svg>
    Compartir resultado por WhatsApp
  `;

  contenedor.appendChild(btn);
}

/* 1. Gratificaciones */
function initGrati() {
  const elSueldo = document.getElementById("g_sueldo");
  if (!elSueldo) return;

  function calcGrati() {
    const out = document.getElementById("g_output");
    if (esVacio(elSueldo.value)) {
      out.innerHTML = `<div class="info-box">💡 Ingresa tu <strong>Sueldo Base Mensual (S/)</strong> para calcular tu gratificación y bonificación extraordinaria.</div>`;
      return;
    }

    const { valor: sueldo, valido, error } = validarMonto(elSueldo.value, "Sueldo Base Mensual (Gratificación)");
    if (!valido) { out.innerHTML = `<div class="error-box">${error}</div>`; return; }

    const tieneHijos = getRadioValue("g_hijos") === "Sí";
    const periodo = document.getElementById("g_periodo").value;
    const fechaIngreso = parseDateISO(document.getElementById("g_fecha").value);
    const pctBono = parseFloat(getRadioValue("g_salud"));
    const montoAf = tieneHijos ? ASIG_FAM_VAL : 0;
    const remComp = sueldo + montoAf;
    const anioActual = new Date().getFullYear();

    const inicioSem = periodo === "Julio" ? new Date(anioActual, 0, 1) : new Date(anioActual, 6, 1);
    const corteSem = periodo === "Julio" ? new Date(anioActual, 5, 30) : new Date(anioActual, 11, 31);

    let mesesEf = 0, diasEf = 0, gratiBase = 0;
    if (fechaIngreso && fechaIngreso <= inicioSem) {
      mesesEf = 6; diasEf = 0; gratiBase = remComp;
    } else if (fechaIngreso && fechaIngreso <= corteSem) {
      let mesesTot = (corteSem.getFullYear() - fechaIngreso.getFullYear()) * 12 + (corteSem.getMonth() - fechaIngreso.getMonth());
      let diasExtra = corteSem.getDate() - fechaIngreso.getDate() + 1;
      if (diasExtra < 0) { mesesTot -= 1; diasExtra += 30; }
      if (diasExtra >= 30) { mesesTot += 1; diasExtra -= 30; }
      mesesEf = Math.max(0, Math.min(6, mesesTot));
      diasEf = mesesEf < 6 ? Math.max(0, diasExtra) : 0;
      if (diasEf >= 30) { mesesEf += 1; diasEf = 0; }
      if (mesesEf >= 6) {
        mesesEf = 6; diasEf = 0; gratiBase = remComp;
      } else {
        const vDoz = remComp / 6.0;
        const vTreint = vDoz / 30.0;
        gratiBase = (vDoz * mesesEf) + (vTreint * diasEf);
      }
    }

    const bonoExtra = gratiBase * pctBono;
    const total = gratiBase + bonoExtra;

    out.innerHTML = `
      <hr class="divider" />
      <div class="grid-3">
        <div class="metric-card"><div class="metric-label">Remuneración Computable</div><div class="metric-value">${fmtMoney(remComp)}</div></div>
        <div class="metric-card"><div class="metric-label">Bonificación Extraordinaria</div><div class="metric-value">${fmtMoney(bonoExtra)}</div></div>
        <div class="metric-card"><div class="metric-label">Total a Recibir</div><div class="metric-value accent">${fmtMoney(total)}</div></div>
      </div>
      <div class="info-box">⏳ <strong>TIEMPO A COMPUTAR:</strong> ${mesesEf} MESES Y ${diasEf} DÍAS (Periodo del ${formatDMY(inicioSem)} al ${formatDMY(corteSem)})</div>
    `;

    mostrarBotonWhatsApp("g_output", fmtMoney(total));
  }

  ["g_sueldo", "g_periodo", "g_fecha"].forEach((id) => {
    document.getElementById(id).addEventListener("input", calcGrati);
    document.getElementById(id).addEventListener("change", calcGrati);
  });
  document.querySelectorAll('input[name="g_hijos"], input[name="g_salud"]').forEach((el) => {
    el.addEventListener("change", calcGrati);
  });
  calcGrati();
}

/* 2. CTS */
function initCts() {
  const elSueldo = document.getElementById("c_sueldo");
  if (!elSueldo) return;

  function calcCts() {
    const out = document.getElementById("c_output");
    if (esVacio(elSueldo.value)) {
      out.innerHTML = `<div class="info-box">💡 Ingresa tu <strong>Sueldo Base Mensual (S/)</strong> para estimar el depósito semestral de CTS.</div>`;
      return;
    }

    const { valor: sueldo, valido, error } = validarMonto(elSueldo.value, "Sueldo Base Mensual (CTS)");
    if (!valido) { out.innerHTML = `<div class="error-box">${error}</div>`; return; }

    const tieneHijos = getRadioValue("c_hijos") === "Sí";
    const periodo = document.getElementById("c_periodo").value;
    const fechaIngreso = parseDateISO(document.getElementById("c_fecha").value);
    const montoAf = tieneHijos ? ASIG_FAM_VAL : 0;
    const remComp = sueldo + montoAf;
    const anioActual = new Date().getFullYear();

    const inicioSem = periodo === "Mayo" ? new Date(anioActual - 1, 10, 1) : new Date(anioActual, 4, 1);
    const fechaCorte = periodo === "Mayo" ? new Date(anioActual, 3, 30) : new Date(anioActual, 9, 31);

    let mesesEf = 0, diasEf = 0, totalCts = 0;
    if (fechaIngreso && fechaIngreso <= inicioSem) {
      mesesEf = 6; diasEf = 0; totalCts = remComp / 2.0;
    } else if (fechaIngreso && fechaIngreso <= fechaCorte) {
      let mesesTot = (fechaCorte.getFullYear() - fechaIngreso.getFullYear()) * 12 + (fechaCorte.getMonth() - fechaIngreso.getMonth());
      let diasExtra = fechaCorte.getDate() - fechaIngreso.getDate() + 1;
      if (diasExtra < 0) { mesesTot -= 1; diasExtra += 30; }
      if (diasExtra >= 30) { mesesTot += 1; diasExtra -= 30; }
      mesesEf = Math.max(0, Math.min(6, mesesTot));
      diasEf = mesesEf < 6 ? Math.max(0, diasExtra) : 0;
      if (diasEf === 30) { mesesEf += 1; diasEf = 0; }
      if (mesesEf >= 6) {
        mesesEf = 6; diasEf = 0; totalCts = remComp / 2.0;
      } else {
        const vDoz = remComp / 12.0;
        const vTreint = vDoz / 30.0;
        totalCts = (vDoz * mesesEf) + (vTreint * diasEf);
      }
    }

    const sextoGrati = remComp / 6.0;
    out.innerHTML = `
      <hr class="divider" />
      <div class="grid-3">
        <div class="metric-card"><div class="metric-label">1/6 Gratificación</div><div class="metric-value">${fmtMoney(sextoGrati)}</div></div>
        <div class="metric-card"><div class="metric-label">Asignación Familiar</div><div class="metric-value">${fmtMoney(montoAf)}</div></div>
        <div class="metric-card"><div class="metric-label">Total CTS Depositado</div><div class="metric-value accent">${fmtMoney(totalCts)}</div></div>
      </div>
      <div class="info-box">⏳ <strong>TIEMPO A COMPUTAR:</strong> ${mesesEf} MESES Y ${diasEf} DÍAS (Periodo del ${formatDMY(inicioSem)} al ${formatDMY(fechaCorte)})</div>
    `;

    mostrarBotonWhatsApp("c_output", fmtMoney(totalCts));
  }

  ["c_sueldo", "c_periodo", "c_fecha"].forEach((id) => {
    document.getElementById(id).addEventListener("input", calcCts);
    document.getElementById(id).addEventListener("change", calcCts);
  });
  document.querySelectorAll('input[name="c_hijos"]').forEach((el) => {
    el.addEventListener("change", calcCts);
  });
  calcCts();
}

/* 3. Liquidación */
function initLiq() {
  const elSueldo = document.getElementById("l_sueldo");
  if (!elSueldo) return;

  function calcLiq() {
    const out = document.getElementById("l_output");
    if (esVacio(elSueldo.value)) {
      out.innerHTML = `<div class="info-box">💡 Ingresa tu <strong>Sueldo Básico Mensual</strong> y fechas de ingreso y cese para estimar tu liquidación.</div>`;
      return;
    }

    const rSueldo = validarMonto(elSueldo.value, "Sueldo Básico Mensual");
    const rQuinta = validarMonto(document.getElementById("l_quinta").value || "0", "Retención Renta 5ta Categoría");
    const fechaIngreso = parseDateISO(document.getElementById("l_ingreso").value);
    const fechaCese = parseDateISO(document.getElementById("l_cese").value);
    const errores = [];
    if (!rSueldo.valido) errores.push(rSueldo.error);
    if (!rQuinta.valido) errores.push(rQuinta.error);
    if (!fechaIngreso || !fechaCese) errores.push("Debe ingresar fechas válidas de ingreso y cese.");
    if (fechaIngreso && fechaCese && fechaCese < fechaIngreso) {
      errores.push("La fecha de cese no puede ser anterior a la fecha de ingreso.");
    }
    if (errores.length) {
      out.innerHTML = errores.map((e) => `<div class="error-box">${e}</div>`).join("");
      return;
    }

    const sueldo = rSueldo.valor;
    const renta5ta = round2(rQuinta.valor);
    const tieneHijos = getRadioValue("l_hijos") === "Sí";
    const montoAf = tieneHijos ? ASIG_FAM_VAL : 0;
    const regimen = document.getElementById("l_regimen").value;
    const modoCts = document.getElementById("l_cts_pagada").value;
    const pension = document.getElementById("l_pension").value;
    const pctSalud = parseFloat(document.getElementById("l_salud").value);

    const remComp = sueldo + montoAf;
    const sextoGrati = remComp / 6.0;
    const baseCts = remComp + sextoGrati;

    const factorGrati = regimen === "General" ? 1.0 : (regimen === "Pequeña" ? 0.5 : 0.0);
    const factorCts = regimen === "General" ? 1.0 : (regimen === "Pequeña" ? 0.5 : 0.0);
    const factorVac = regimen === "Microempresa" ? 0.5 : (regimen === "Pequeña" ? 0.5 : 1.0);

    const anioCese = fechaCese.getFullYear();
    const inicioGratiSem = fechaCese.getMonth() < 6 ? new Date(anioCese, 0, 1) : new Date(anioCese, 6, 1);
    const desdeGrati = fechaIngreso > inicioGratiSem ? fechaIngreso : inicioGratiSem;
    let mesesGrati = 0, diasGrati = 0, gratiTrunca = 0;
    if (fechaCese >= desdeGrati) {
      const mdG = calcMesesDiasInclusive(desdeGrati, fechaCese);
      mesesGrati = Math.min(6, mdG.meses);
      diasGrati = mesesGrati < 6 ? mdG.dias : 0;
      gratiTrunca = round2(((remComp / 6.0) * mesesGrati + (remComp / 180.0) * diasGrati) * factorGrati);
    }
    const bonoExtraLiq = round2(gratiTrunca * pctSalud);

    let inicioCtsSem = new Date(anioCese - 1, 10, 1);
    if (modoCts === "AUTO") {
      if (fechaCese.getMonth() >= 4 && fechaCese.getMonth() <= 9) {
        inicioCtsSem = new Date(anioCese, 4, 1);
      } else if (fechaCese.getMonth() >= 10) {
        inicioCtsSem = new Date(anioCese, 10, 1);
      } else {
        inicioCtsSem = new Date(anioCese - 1, 10, 1);
      }
    }
    const desdeCts = fechaIngreso > inicioCtsSem ? fechaIngreso : inicioCtsSem;
    let mesesCts = 0, diasCts = 0, ctsTrunca = 0;
    if (fechaCese >= desdeCts) {
      const mdC = calcMesesDiasInclusive(desdeCts, fechaCese);
      mesesCts = Math.min(6, mdC.meses);
      diasCts = mesesCts < 6 ? mdC.dias : 0;
      ctsTrunca = round2(((baseCts / 12.0) * mesesCts + (baseCts / 360.0) * diasCts) * factorCts);
    }

    let ultimoAniv = new Date(fechaCese.getFullYear(), fechaIngreso.getMonth(), fechaIngreso.getDate());
    if (ultimoAniv > fechaCese) {
      ultimoAniv = new Date(fechaCese.getFullYear() - 1, fechaIngreso.getMonth(), fechaIngreso.getDate());
    }
    const desdeVac = fechaIngreso > ultimoAniv ? fechaIngreso : ultimoAniv;
    const mdV = calcMesesDiasInclusive(desdeVac, fechaCese);
    const mesesVac = Math.min(12, mdV.meses);
    const diasVac = mesesVac < 12 ? mdV.dias : 0;
    const vacTrunca = round2(((remComp / 12.0) * mesesVac + (remComp / 360.0) * diasVac) * factorVac);

    let descPension = 0;
    if (pension === "ONP") descPension = round2(vacTrunca * 0.13);
    else if (pension === "AFP_1137") descPension = round2(vacTrunca * 0.1137);
    else if (pension === "AFP_FLUJO") descPension = round2(vacTrunca * 0.1284);

    const totalBeneficios = round2(gratiTrunca + bonoExtraLiq + ctsTrunca + vacTrunca);
    const totalDescuentos = round2(descPension + renta5ta);
    const netoLiquidacion = round2(totalBeneficios - totalDescuentos);

    out.innerHTML = `
      <hr class="divider" />
      <div class="grid-3">
        <div class="metric-card"><div class="metric-label">Gratificación Trunca + Bono</div><div class="metric-value">${fmtMoney(gratiTrunca + bonoExtraLiq)}</div></div>
        <div class="metric-card"><div class="metric-label">CTS Trunca</div><div class="metric-value">${fmtMoney(ctsTrunca)}</div></div>
        <div class="metric-card"><div class="metric-label">Neto Estimado Liquidación</div><div class="metric-value accent">${fmtMoney(netoLiquidacion)}</div></div>
      </div>
      <table>
        <thead><tr><th>Concepto de Liquidación</th><th class="num">Importe (S/)</th></tr></thead>
        <tbody>
          <tr><td>Gratificación Trunca (${mesesGrati}m ${diasGrati}d)</td><td class="num">${fmtMoney(gratiTrunca)}</td></tr>
          <tr><td>Bonificación Extraordinaria (${(pctSalud * 100).toFixed(2)}%)</td><td class="num">${fmtMoney(bonoExtraLiq)}</td></tr>
          <tr><td>CTS Trunca (${mesesCts}m ${diasCts}d)</td><td class="num">${fmtMoney(ctsTrunca)}</td></tr>
          <tr><td>Vacaciones Truncas (${mesesVac}m ${diasVac}d)</td><td class="num">${fmtMoney(vacTrunca)}</td></tr>
          <tr class="total-row"><td>TOTAL BENEFICIOS COMPUTADOS</td><td class="num">${fmtMoney(totalBeneficios)}</td></tr>
          <tr><td>Descuento Pensión (sobre Vacaciones)</td><td class="num">- ${fmtMoney(descPension)}</td></tr>
          <tr><td>Retención Renta 5ta Categoría</td><td class="num">- ${fmtMoney(renta5ta)}</td></tr>
          <tr class="neto-row"><td>NETO ESTIMADO A RECIBIR</td><td class="num">${fmtMoney(netoLiquidacion)}</td></tr>
        </tbody>
      </table>
      <div class="info-box">ℹ️ Régimen: <strong>${regimen}</strong> · Remuneración computable: <strong>${fmtMoney(remComp)}</strong> (incluye Asignación Familiar: ${fmtMoney(montoAf)}).</div>
    `;

    mostrarBotonWhatsApp("l_output", fmtMoney(netoLiquidacion));
  }

  ["l_sueldo", "l_regimen", "l_ingreso", "l_cese", "l_cts_pagada", "l_pension", "l_quinta", "l_salud", "l_motivo"].forEach((id) => {
    document.getElementById(id).addEventListener("input", calcLiq);
    document.getElementById(id).addEventListener("change", calcLiq);
  });
  document.querySelectorAll('input[name="l_hijos"]').forEach((el) => {
    el.addEventListener("change", calcLiq);
  });
  calcLiq();
}

/* 4. Sueldo Neto */
function estimarQuintaMensual(remuneracionMensual) {
  if (remuneracionMensual <= 0) return 0;
  const ingresoAnual = (remuneracionMensual * 12) + (remuneracionMensual * 2);
  const rentaNeta = Math.max(0, ingresoAnual - (7 * UIT_VAL));
  if (rentaNeta <= 0) return 0;

  let impuestoAnual = 0;
  impuestoAnual += Math.min(rentaNeta, 5 * UIT_VAL) * 0.08;
  if (rentaNeta > 5 * UIT_VAL) impuestoAnual += Math.min(rentaNeta - 5 * UIT_VAL, 15 * UIT_VAL) * 0.14;
  if (rentaNeta > 20 * UIT_VAL) impuestoAnual += Math.min(rentaNeta - 20 * UIT_VAL, 15 * UIT_VAL) * 0.17;
  if (rentaNeta > 35 * UIT_VAL) impuestoAnual += Math.min(rentaNeta - 35 * UIT_VAL, 10 * UIT_VAL) * 0.20;
  if (rentaNeta > 45 * UIT_VAL) impuestoAnual += (rentaNeta - 45 * UIT_VAL) * 0.30;

  return impuestoAnual / 12.0;
}

function initNeto() {
  const elSueldo = document.getElementById("n_sueldo");
  if (!elSueldo) return;

  function calcNeto() {
    const pension = document.getElementById("n_pension").value;
    document.getElementById("n_afp_wrap").style.display = pension === "AFP_PROM" ? "block" : "none";

    const quintaModo = document.getElementById("n_quinta_modo").value;
    document.getElementById("n_quinta_manual_wrap").style.display = quintaModo === "MANUAL" ? "block" : "none";

    const out = document.getElementById("n_output");
    if (esVacio(elSueldo.value)) {
      out.innerHTML = `<div class="info-box">💡 Ingresa tu <strong>Sueldo Bruto Mensual</strong> para ver el desglose de descuentos y tu sueldo neto estimado.</div>`;
      return;
    }

    const rSueldo = validarMonto(elSueldo.value, "Sueldo Bruto Mensual");
    if (!rSueldo.valido) { out.innerHTML = `<div class="error-box">${rSueldo.error}</div>`; return; }

    let quintaManual = 0;
    if (quintaModo === "MANUAL") {
      const rManual = validarMonto(document.getElementById("n_quinta_manual").value, "Retención Mensual 5ta Categoría");
      if (!rManual.valido) { out.innerHTML = `<div class="error-box">${rManual.error}</div>`; return; }
      quintaManual = rManual.valor;
    }

    const montoAf = getRadioValue("n_hijos") === "Sí" ? ASIG_FAM_VAL : 0;
    const brutaTotal = rSueldo.valor + montoAf;

    let descuentoPension = 0;
    let etiquetaPension = "Sin descuento";
    if (pension === "ONP") {
      descuentoPension = brutaTotal * 0.13;
      etiquetaPension = "Descuento Sistema de Pensiones (ONP)";
    } else if (pension === "AFP_PROM") {
      const tipoAfp = document.getElementById("n_afp_tipo").value;
      const comision = tipoAfp === "FLUJO" ? 0.0147 : 0.0055;
      const tasaAfp = 0.10 + 0.0135 + comision;
      descuentoPension = brutaTotal * tasaAfp;
      etiquetaPension = "Descuento Sistema de Pensiones (AFP)";
    }

    let descuentoQuinta = 0;
    if (quintaModo === "AUTO") descuentoQuinta = estimarQuintaMensual(brutaTotal);
    else if (quintaModo === "MANUAL") descuentoQuinta = quintaManual;

    const netoFinal = brutaTotal - descuentoPension - descuentoQuinta;

    out.innerHTML = `
      <hr class="divider" />
      <h3>📊 Desglose de Boleta del Nuevo Ingreso</h3>
      <table>
        <thead><tr><th>Concepto Remunerativo / Descuento</th><th class="num">Monto (S/)</th></tr></thead>
        <tbody>
          <tr><td>Sueldo Bruto Base</td><td class="num">${fmtMoney(rSueldo.valor)}</td></tr>
          <tr><td>Asignación Familiar</td><td class="num">${fmtMoney(montoAf)}</td></tr>
          <tr><td>Remuneración Bruta Total</td><td class="num">${fmtMoney(brutaTotal)}</td></tr>
          <tr><td>${etiquetaPension}</td><td class="num">- ${fmtMoney(descuentoPension)}</td></tr>
          ${descuentoQuinta > 0 ? `<tr><td>Renta de 5ta Categoría (${quintaModo === "AUTO" ? "Estimado" : "Manual"})</td><td class="num">- ${fmtMoney(descuentoQuinta)}</td></tr>` : ""}
          <tr class="neto-row"><td>NETO A RECIBIR (En Cuenta)</td><td class="num">${fmtMoney(netoFinal)}</td></tr>
        </tbody>
      </table>
      <div class="success-box">💵 El colaborador recibirá líquidos cada mes: ${fmtMoney(netoFinal)}</div>
    `;

    mostrarBotonWhatsApp("n_output", fmtMoney(netoFinal));
  }

  ["n_sueldo", "n_quinta_modo", "n_quinta_manual", "n_pension", "n_afp_tipo"].forEach((id) => {
    document.getElementById(id).addEventListener("input", calcNeto);
    document.getElementById(id).addEventListener("change", calcNeto);
  });
  document.querySelectorAll('input[name="n_hijos"]').forEach((el) => {
    el.addEventListener("change", calcNeto);
  });
  calcNeto();
}

/* 5. Impuesto 5ta */
function initIr5() {
  const irSueldoEl = document.getElementById("ir_sueldo");
  const irGratiEl = document.getElementById("ir_grati");
  if (!irSueldoEl || !irGratiEl) return;

  let gratiEditadoManual = false;

  function calcIr5() {
    const mesEl = document.getElementById("ir_mes");
    const mesActual = mesEl ? parseInt(mesEl.value, 10) : 1;
    const out = document.getElementById("ir_output");

    const sueldoRaw = irSueldoEl.value;
    const gratiRaw = irGratiEl.value;
    const retenidoRaw = document.getElementById("ir_retenido").value;

    if (esVacio(sueldoRaw)) {
      out.innerHTML = `<div class="info-box">💡 Ingresa tu <strong>Ingreso Mensual Bruto</strong> para estimar tu retención anual y mensual de Renta de 5ta Categoría.</div>`;
      return;
    }

    const rSueldo = validarMonto(sueldoRaw, "Ingreso Mensual Bruto (5ta Cat)");
    const rGrati = esVacio(gratiRaw)
      ? { valor: 0, valido: true, error: "" }
      : validarMonto(gratiRaw, "Gratificaciones Proyectadas");
    const rRetenido = esVacio(retenidoRaw)
      ? { valor: 0, valido: true, error: "" }
      : validarMonto(retenidoRaw, "Retenciones ya descontadas");

    if (!rSueldo.valido || !rGrati.valido || !rRetenido.valido) {
      const mensajeError = !rSueldo.valido ? rSueldo.error : (!rGrati.valido ? rGrati.error : rRetenido.error);
      out.innerHTML = `<div class="error-box">${mensajeError}</div>`;
      return;
    }

    const ingresoAnual = (rSueldo.valor * 12) + rGrati.valor;
    const deduccion7uit = 7 * UIT_VAL;
    const rentaNeta = Math.max(0, ingresoAnual - deduccion7uit);

    let impuestoAnual = 0;
    if (rentaNeta > 0) {
      impuestoAnual += Math.min(rentaNeta, 5 * UIT_VAL) * 0.08;
      if (rentaNeta > 5 * UIT_VAL) impuestoAnual += Math.min(rentaNeta - 5 * UIT_VAL, 15 * UIT_VAL) * 0.14;
      if (rentaNeta > 20 * UIT_VAL) impuestoAnual += Math.min(rentaNeta - 20 * UIT_VAL, 15 * UIT_VAL) * 0.17;
      if (rentaNeta > 35 * UIT_VAL) impuestoAnual += Math.min(rentaNeta - 35 * UIT_VAL, 10 * UIT_VAL) * 0.20;
      if (rentaNeta > 45 * UIT_VAL) impuestoAnual += (rentaNeta - 45 * UIT_VAL) * 0.30;
    }

    const saldoPorRetener = Math.max(0, impuestoAnual - rRetenido.valor);
    const mesesDivisor = Math.max(1, 13 - mesActual);
    const retencionMensual = saldoPorRetener / mesesDivisor;

    const mensajeTramo = rentaNeta <= 0
      ? `Tu ingreso anual proyectado (${fmtMoney(ingresoAnual)}) no supera las 7 UIT (${fmtMoney(deduccion7uit)}), por lo que no hay retención estimada.`
      : `Impuesto anual proyectado: ${fmtMoney(impuestoAnual)} · Menos retenido previo: ${fmtMoney(rRetenido.valor)} · Dividido entre ${mesesDivisor} ${mesesDivisor === 1 ? "mes" : "meses"} (desde el mes ${mesActual}).`;

    out.innerHTML = `
      <hr class="divider" />
      <div class="grid-3">
        <div class="metric-card">
          <div class="metric-label">Renta Bruta Anual Proyectada</div>
          <div class="metric-value">${fmtMoney(ingresoAnual)}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Renta Neta Imponible (-7 UIT)</div>
          <div class="metric-value">${fmtMoney(rentaNeta)}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Retención Mensual Sugerida</div>
          <div class="metric-value accent">${fmtMoney(retencionMensual)}</div>
        </div>
      </div>
      <div class="info-box">💡 ${mensajeTramo}</div>
    `;

    mostrarBotonWhatsApp("ir_output", fmtMoney(retencionMensual));
  }

  irGratiEl.addEventListener("input", () => {
    const valLimpio = String(irGratiEl.value).trim();
    const num = Number(valLimpio.replace(/,/g, ""));
    if (valLimpio === "" || (!Number.isNaN(num) && num === 0)) {
      gratiEditadoManual = false;
    } else {
      gratiEditadoManual = true;
    }
    calcIr5();
  });

  irSueldoEl.addEventListener("input", () => {
    if (!gratiEditadoManual) {
      if (esVacio(irSueldoEl.value)) {
        irGratiEl.value = "";
      } else {
        const r = validarMonto(irSueldoEl.value, "Ingreso Mensual Bruto");
        if (r.valido) irGratiEl.value = (r.valor * 2).toFixed(2);
      }
    }
    calcIr5();
  });

  ["ir_mes", "ir_retenido"].forEach((id) => {
    document.getElementById(id).addEventListener("input", calcIr5);
    document.getElementById(id).addEventListener("change", calcIr5);
  });

  calcIr5();
}

/* 6. Horas Extras */
function initHe() {
  const elSueldo = document.getElementById("he_sueldo");
  if (!elSueldo) return;

  function calcHe() {
    const out = document.getElementById("he_output");
    if (esVacio(elSueldo.value)) {
      out.innerHTML = `<div class="info-box">💡 Escribe tu <strong>Sueldo Base Mensual (S/)</strong> para calcular el valor de la hora ordinaria y el pago por horas extras.</div>`;
      return;
    }

    const rSueldo = validarMonto(elSueldo.value, "Sueldo Base Mensual (Horas Extras)");
    const rH25 = validarEntero(document.getElementById("he_h25").value || "0", "Número de Horas Extras (25%)");
    const rH35 = validarEntero(document.getElementById("he_h35").value || "0", "Número de Horas Extras (35%)");
    const errores = [];
    if (!rSueldo.valido) errores.push(rSueldo.error);
    if (!rH25.valido) errores.push(rH25.error);
    if (!rH35.valido) errores.push(rH35.error);
    if (errores.length) {
      out.innerHTML = errores.map((e) => `<div class="error-box">${e}</div>`).join("");
      return;
    }

    const valorHoraBase = rSueldo.valor / 30.0 / 8.0;
    const recargoNocturno = document.getElementById("he_noct").checked ? valorHoraBase * 0.35 : 0;
    const valorHoraOrdinaria = valorHoraBase + recargoNocturno;

    const pago25 = rH25.valor * valorHoraOrdinaria * 1.25;
    const pago35 = rH35.valor * valorHoraOrdinaria * 1.35;
    const totalAdicional = pago25 + pago35;

    out.innerHTML = `
      <hr class="divider" />
      <div class="grid-3">
        <div class="metric-card"><div class="metric-label">Valor Hora Ordinaria</div><div class="metric-value">${fmtMoney(valorHoraOrdinaria)}</div></div>
        <div class="metric-card"><div class="metric-label">Pago Horas (25% + 35%)</div><div class="metric-value">${fmtMoney(totalAdicional)}</div></div>
        <div class="metric-card"><div class="metric-label">Total Adicional a Pagar</div><div class="metric-value accent">${fmtMoney(totalAdicional)}</div></div>
      </div>
      <div class="info-box">⏱️ Detalle: ${rH25.valor}h al 25% = <strong>${fmtMoney(pago25)}</strong> · ${rH35.valor}h al 35% = <strong>${fmtMoney(pago35)}</strong>${document.getElementById("he_noct").checked ? " · Incluye recargo nocturno del 35%." : "."}</div>
    `;

    mostrarBotonWhatsApp("he_output", fmtMoney(totalAdicional));
  }

  ["he_sueldo", "he_h25", "he_h35", "he_noct"].forEach((id) => {
    document.getElementById(id).addEventListener("input", calcHe);
    document.getElementById(id).addEventListener("change", calcHe);
  });
  calcHe();
}

document.addEventListener("DOMContentLoaded", () => {
  initGrati();
  initCts();
  initLiq();
  initNeto();
  initIr5();
  initHe();
});