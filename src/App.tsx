import { useState, useMemo } from 'react';

export default function App() {
  // Ahora sí, arranca estrictamente en el mes 0
  const [mesesProyeccion, setMesesProyeccion] = useState(0);

  // --- DATOS DEL PROYECTO (XOOK - DEPTO 2217) ---
  const DATA = {
    proyecto: "XOOK", 
    lote: "Depto. 2217 (Modelo A)", 
    superficie: "31.07 m²", 
    valorContrato: 1501150.00, 
    valorMercadoEstimado: 1759304.88,
    saldoVencido: 48705.00, // Enganches vencidos [cite: 109]
    tasaMensual: 0.02 // 24% anual / 12 meses
  };

  // --- CÁLCULOS DINÁMICOS ---
  const simulacion = useMemo(() => {
    let tabla = [];
    let capitalTotal = 0;
    
    for (let i = 0; i <= mesesProyeccion; i++) {
      let concepto = "";
      let monto = 0;
      let diaPago = 30; // Los enganches de XOOK son los días 30 [cite: 153]

      if (i === 0) {
        concepto = "Mes 0 - Aportación Inicial (Saldo Vencido)";
        monto = DATA.saldoVencido;
      } else if (i >= 1 && i <= 18) {
        // Continuamos con el Enganche #13 en adelante [cite: 153]
        concepto = `Mes ${i} - Enganche #${12 + i}`;
        monto = 12176.25;
      } else if (i >= 19 && i <= 24) {
        // Pausa sin pagos antes de la liquidación final
        concepto = `Mes ${i} - Espera de escrituración`;
        monto = 0;
      } else if (i === 25) {
        // Parcialidad 1 - Liquidación del Departamento en 2028 [cite: 157]
        concepto = `Mes ${i} - Parcialidad 1 (Liquidación)`;
        monto = 1125862.39;
        diaPago = 29; // Fecha exacta marcada en estado de cuenta para la liquidación [cite: 157]
      } else {
        concepto = `Mes ${i} - Departamento Liquidado (Espera de venta)`;
        monto = 0;
      }

      // Cálculo corregido de fechas (Avanza correctamente de marzo a abril, etc.)
      const baseMonth = 2 + i; // i=0 es Marzo (Mes 3)
      const anio = 2026 + Math.floor(baseMonth / 12);
      const mes = (baseMonth % 12) + 1;
      
      let day = diaPago;
      if (mes === 2) day = (anio % 4 === 0) ? 29 : 28; // Ajuste para febrero
      
      const fechaStr = `${day.toString().padStart(2, '0')}/${mes.toString().padStart(2, '0')}/${anio}`;

      // Lógica de mes vencido pura
      const mesesActivo = mesesProyeccion - i;
      const ganancia = monto * DATA.tasaMensual * Math.max(0, mesesActivo);

      tabla.push({
        id: i,
        concepto: concepto,
        fecha: fechaStr,
        monto: monto,
        mesesActivo: mesesActivo,
        ganancia: ganancia
      });

      capitalTotal += monto;
    }

    const gananciaTotal = tabla.reduce((acc, curr) => acc + curr.ganancia, 0);

    return {
      tabla,
      capitalTotal,
      gananciaTotal,
      montoFinal: capitalTotal + gananciaTotal
    };
  }, [mesesProyeccion]);

  const f = (val: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(val);

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-gray-800 font-sans p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* ENCABEZADO ESTILO GOOGLE */}
        <div className="border-b border-gray-200 pb-6 mb-6 text-center md:text-left">
          <h1 className="text-3xl font-normal tracking-tight text-gray-900 mb-2">
            🏢 Simulador de Inversión Patrimonial (XOOK)
          </h1>
          <p className="text-gray-600 text-sm">
            Propuesta de financiamiento con rendimiento garantizado del 24% anual sobre capital aportado.
          </p>
        </div>

        {/* TARJETAS DE CONTEXTO */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
          <div className="bg-white border border-gray-200 p-5 rounded-xl shadow-sm">
            <p className="text-gray-500 text-[11px] font-medium uppercase tracking-wider mb-1">📍 Propiedad</p>
            <h3 className="text-gray-900 font-medium text-lg">{DATA.lote}</h3>
            <p className="text-gray-500 text-xs mt-1">{DATA.proyecto} ({DATA.superficie})</p>
          </div>
          <div className="bg-white border border-gray-200 p-5 rounded-xl shadow-sm">
            <p className="text-gray-500 text-[11px] font-medium uppercase tracking-wider mb-1">📝 Valor Contrato</p>
            <h3 className="text-gray-900 font-medium text-lg">{f(DATA.valorContrato)}</h3>
          </div>
          <div className="bg-white border border-gray-200 p-5 rounded-xl shadow-sm">
            <p className="text-gray-500 text-[11px] font-medium uppercase tracking-wider mb-1">📈 Valor Mercado (2026)</p>
            <h3 className="text-gray-900 font-medium text-lg">{f(DATA.valorMercadoEstimado)}</h3>
          </div>
          <div className="bg-white border border-blue-200 bg-blue-50/50 p-5 rounded-xl shadow-sm">
            <p className="text-[#1a73e8] text-[11px] font-bold uppercase tracking-wider mb-1">🤝 Rendimiento Inversionista</p>
            <h3 className="text-[#1a73e8] font-medium text-lg">24% s/ Capital</h3>
          </div>
        </div>

        {/* CONTENEDOR PRINCIPAL DE RESULTADOS */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          
          <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-gray-100">
            <div className="py-2">
              <p className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-2">💰 Total Aportado</p>
              <p className="text-4xl font-normal text-gray-900">{f(simulacion.capitalTotal)}</p>
            </div>
            <div className="py-2">
              <p className="text-[#188038] text-xs font-bold uppercase tracking-wider mb-2">💵 Ganancia Generada</p>
              <p className="text-4xl font-normal text-[#188038]">{f(simulacion.gananciaTotal)}</p>
            </div>
            <div className="py-2">
              <p className="text-[#1a73e8] text-xs font-bold uppercase tracking-wider mb-2">🏦 Retorno Total a Recibir</p>
              <p className="text-4xl font-medium text-[#1a73e8]">{f(simulacion.montoFinal)}</p>
            </div>
          </div>

          {/* SLIDER DE MESES */}
          <div className="bg-gray-50 border-t border-gray-100 p-6 md:px-12">
            <div className="flex justify-between items-center mb-4">
              <label className="text-gray-700 text-sm font-medium">⏱️ Proyección a futuro (meses de inversión)</label>
              <span className="text-xl font-medium text-[#1a73e8] bg-blue-100 px-3 py-1 rounded-md">
                {mesesProyeccion} {mesesProyeccion === 1 ? 'mes' : 'meses'}
              </span>
            </div>
            {/* El slider permite 0 meses sin problema */}
            <input 
              type="range" 
              min="0" 
              max="48" 
              value={mesesProyeccion} 
              onChange={(e) => setMesesProyeccion(parseInt(e.target.value))}
              className="w-full h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer accent-[#1a73e8]"
            />
          </div>
        </div>

        {/* TABLA DE AMORTIZACIÓN */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
            <span className="text-lg">📊</span>
            <h2 className="text-gray-800 font-medium text-sm">Desglose de aportaciones y rendimientos</h2>
          </div>
          <div className="overflow-x-auto h-[500px] relative">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white z-10 shadow-sm">
                <tr className="border-b border-gray-200">
                  <th className="px-6 py-4 text-gray-500 text-[11px] font-medium uppercase tracking-wider bg-white">Concepto</th>
                  <th className="px-6 py-4 text-gray-500 text-[11px] font-medium uppercase tracking-wider bg-white">Fecha Est.</th>
                  <th className="px-6 py-4 text-gray-500 text-[11px] font-medium uppercase tracking-wider bg-white">Capital Aportado</th>
                  <th className="px-6 py-4 text-gray-500 text-[11px] font-medium uppercase tracking-wider text-center bg-white">Meses Generando</th>
                  <th className="px-6 py-4 text-[#188038] text-[11px] font-medium uppercase tracking-wider text-right bg-white">Interés (24%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {simulacion.tabla.map((fila) => (
                  <tr key={fila.id} className={`transition-colors duration-150 ${fila.monto === 0 ? 'bg-gray-50' : 'hover:bg-gray-50'}`}>
                    <td className={`px-6 py-4 font-medium ${fila.monto === 0 ? 'text-gray-500 italic' : 'text-gray-800'}`}>{fila.concepto}</td>
                    <td className="px-6 py-4 text-gray-500 tabular-nums">{fila.fecha}</td>
                    <td className={`px-6 py-4 tabular-nums ${fila.monto === 0 ? 'text-gray-400' : 'font-medium text-gray-700'}`}>{f(fila.monto)}</td>
                    <td className="px-6 py-4 text-gray-500 text-center tabular-nums">{fila.mesesActivo}</td>
                    <td className="px-6 py-4 font-medium text-[#188038] text-right tabular-nums">+{f(fila.ganancia)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}