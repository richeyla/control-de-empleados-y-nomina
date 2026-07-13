// Deducciones de ley RD
const TASA_AFP = 0.0287; // 2.87%
const TASA_SFS = 0.0304; // 3.04%

// Escala ISR anual DGII (RD$)
const calcularISRMensual = (salarioMensualCotizable) => {
  const anual = salarioMensualCotizable * 12;
  let isrAnual = 0;

  if (anual <= 416220) {
    isrAnual = 0;
  } else if (anual <= 624329) {
    isrAnual = (anual - 416220) * 0.15;
  } else if (anual <= 867123) {
    isrAnual = 31216 + (anual - 624329) * 0.20;
  } else {
    isrAnual = 79776 + (anual - 867123) * 0.25;
  }

  return isrAnual / 12;
};

const calcularNominaEmpleado = (salarioBruto) => {
  const afp = salarioBruto * TASA_AFP;
  const sfs = salarioBruto * TASA_SFS;
  // El ISR se calcula sobre el salario luego de restar AFP y SFS
  const cotizable = salarioBruto - afp - sfs;
  const isr = calcularISRMensual(cotizable);
  const salarioNeto = salarioBruto - afp - sfs - isr;

  return {
    afp: Number(afp.toFixed(2)),
    sfs: Number(sfs.toFixed(2)),
    isr: Number(isr.toFixed(2)),
    salarioNeto: Number(salarioNeto.toFixed(2))
  };
};

module.exports = { calcularNominaEmpleado };