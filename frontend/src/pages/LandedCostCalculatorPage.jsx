import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  Ship, 
  Plane, 
  Truck, 
  HelpCircle, 
  Info, 
  CheckCircle2, 
  TrendingUp, 
  Printer, 
  RotateCcw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building2,
  DollarSign,
  Percent,
  X,
  FileText,
  Globe
} from 'lucide-react';

export default function LandedCostCalculatorPage() {
  // Preset real-world examples directly from South African Trade curriculum
  const PRESETS = [
    {
      id: "cognac",
      name: "French Cognac (Sea Freight - Durban)",
      badge: "Specialist Beverage Import",
      country: "France (Bordeaux)",
      port: "Durban Port Terminal (Sea Freight)",
      incoterm: "FOB Bordeaux",
      description: "A South African registered company imports 1,000 bottles of premium French cognac from Bordeaux to Durban Port via 20ft sea container.",
      documents: [
        "SARS RLA Importer Registration Code",
        "SARS SAD 500 Customs Declaration",
        "Department of Agriculture Liquor Import Certificate",
        "Commercial Invoice & Certificate of Origin (EUR.1)",
        "Bill of Lading (B/L) & Marine Cargo Insurance"
      ],
      currency: "EUR",
      exchangeRate: 20.00,
      quantity: 1000,
      unitPriceForeign: 25.00,
      shippingMode: "Sea",
      freightZar: 18000,
      insuranceZar: 3500,
      dutyPercent: 15,
      portHandlingZar: 4500,
      clearingFeeZar: 3200,
      localTransportZar: 4000,
      isVatRegistered: true,
      targetMarginPercent: 35,
    },
    {
      id: "machinery",
      name: "German Machinery (CIF Durban)",
      badge: "Industrial Capital Goods",
      country: "Germany (Hamburg)",
      port: "Durban Container Terminal (Sea Freight)",
      incoterm: "CIF Durban (Incoterms 2020)",
      description: "Importing 100 industrial machinery units from a German engineering supplier under CIF Durban rules.",
      documents: [
        "SARS SAD 500 Customs Declaration",
        "NRCS Letter of Authority (LOA) for Compulsory Specifications",
        "Commercial Invoice with Detailed HS 8479 Classification",
        "Packing List & Marine Insurance Certificate",
        "Proof of Foreign Currency Payment via SARB Authorized Dealer"
      ],
      currency: "EUR",
      exchangeRate: 20.00,
      quantity: 100,
      unitPriceForeign: 500.00,
      shippingMode: "Sea",
      freightZar: 12000,
      insuranceZar: 2000,
      dutyPercent: 10,
      portHandlingZar: 5000,
      clearingFeeZar: 3500,
      localTransportZar: 4500,
      isVatRegistered: true,
      targetMarginPercent: 30,
    },
    {
      id: "electronics",
      name: "Guangzhou Electronics (Air Cargo - JNB)",
      badge: "Consumer Tech & Telecoms",
      country: "China (Guangzhou / Shenzhen)",
      port: "OR Tambo International Airport (JNB Air Cargo)",
      incoterm: "FCA Guangzhou",
      description: "Importing 500 smart devices from Guangzhou to Johannesburg via expedited air cargo for rapid retail/online turnaround.",
      documents: [
        "Airway Bill (AWB) from Airline Carrier",
        "SARS SAD 500 Air Cargo Entry",
        "ICASA Telecommunications Type Approval",
        "NRCS Safety Compliance Certificate",
        "Supplier Commercial Invoice & Lithium Battery Safety Declaration"
      ],
      currency: "USD",
      exchangeRate: 18.50,
      quantity: 500,
      unitPriceForeign: 45.00,
      shippingMode: "Air",
      freightZar: 22000,
      insuranceZar: 3000,
      dutyPercent: 0, // Duty-free electronics under WTO ITA / Chapter 84-85
      portHandlingZar: 2800,
      clearingFeeZar: 2500,
      localTransportZar: 1800,
      isVatRegistered: true,
      targetMarginPercent: 40,
    }
  ];

  // State Variables
  const [currentScenarioName, setCurrentScenarioName] = useState("Custom Import Calculation");
  const [currency, setCurrency] = useState("USD");
  const [exchangeRate, setExchangeRate] = useState(18.50);
  const [quantity, setQuantity] = useState(100);
  const [unitPriceForeign, setUnitPriceForeign] = useState(50);
  const [shippingMode, setShippingMode] = useState("Sea");
  const [freightZar, setFreightZar] = useState(12000);
  const [insuranceZar, setInsuranceZar] = useState(2000);
  const [dutyPercent, setDutyPercent] = useState(10);
  const [portHandlingZar, setPortHandlingZar] = useState(3500);
  const [clearingFeeZar, setClearingFeeZar] = useState(2500);
  const [localTransportZar, setLocalTransportZar] = useState(2000);
  const [isVatRegistered, setIsVatRegistered] = useState(true);
  const [targetMarginPercent, setTargetMarginPercent] = useState(35);

  // Modal State for Scenarios
  const [selectedScenarioModal, setSelectedScenarioModal] = useState(null);

  const applyPreset = (preset) => {
    setCurrentScenarioName(preset.name);
    setCurrency(preset.currency);
    setExchangeRate(preset.exchangeRate);
    setQuantity(preset.quantity);
    setUnitPriceForeign(preset.unitPriceForeign);
    setShippingMode(preset.shippingMode);
    setFreightZar(preset.freightZar);
    setInsuranceZar(preset.insuranceZar);
    setDutyPercent(preset.dutyPercent);
    setPortHandlingZar(preset.portHandlingZar);
    setClearingFeeZar(preset.clearingFeeZar);
    setLocalTransportZar(preset.localTransportZar);
    setIsVatRegistered(preset.isVatRegistered);
    setTargetMarginPercent(preset.targetMarginPercent);
  };

  const handleCurrencyChange = (curr) => {
    setCurrency(curr);
    if (curr === 'USD') setExchangeRate(18.50);
    else if (curr === 'EUR') setExchangeRate(20.00);
    else if (curr === 'GBP') setExchangeRate(23.50);
    else if (curr === 'CNY') setExchangeRate(2.55);
    else if (curr === 'ZAR') setExchangeRate(1.00);
  };

  // Calculations under South African Revenue Service (SARS) rules
  const calculations = useMemo(() => {
    const qty = Math.max(1, Number(quantity) || 1);
    const fx = Math.max(0.001, Number(exchangeRate) || 1);
    const foreignUnit = Math.max(0, Number(unitPriceForeign) || 0);
    
    // 1. Total Foreign Value & Customs Value in ZAR (FOB basis)
    const foreignTotal = foreignUnit * qty;
    const customsValueZar = foreignTotal * fx;

    // 2. Customs Duty
    const dutyRate = Math.max(0, Number(dutyPercent) || 0) / 100;
    const customsDutyZar = customsValueZar * dutyRate;

    // 3. SARS Added Tax Value (ATV) for Import VAT (15%)
    // SARS Rule (Section 13(2)): ATV = (Customs Value + 10% statutory uplift) + Customs Duty
    const statutoryUpliftZar = customsValueZar * 0.10;
    const atvZar = customsValueZar + statutoryUpliftZar + customsDutyZar;
    const importVatZar = atvZar * 0.15;

    // 4. International Freight & Insurance
    const freight = Math.max(0, Number(freightZar) || 0);
    const insurance = Math.max(0, Number(insuranceZar) || 0);

    // 5. Local Clearing & Port Fees
    const port = Math.max(0, Number(portHandlingZar) || 0);
    const clearing = Math.max(0, Number(clearingFeeZar) || 0);
    const localTransport = Math.max(0, Number(localTransportZar) || 0);
    const totalLocalLogistics = port + clearing + localTransport;

    // 6. Total Cash Outlay (Total money required to clear and receive goods)
    const totalCashOutlay = customsValueZar + freight + insurance + customsDutyZar + importVatZar + totalLocalLogistics;

    // 7. Net Landed Cost (Distinguishing recoverable input VAT)
    const netLandedCostZar = isVatRegistered 
      ? totalCashOutlay - importVatZar 
      : totalCashOutlay;

    const netCostPerUnit = netLandedCostZar / qty;

    // 8. Selling Price & Margin
    const margin = Math.min(95, Math.max(1, Number(targetMarginPercent) || 30)) / 100;
    const recommendedSellingPricePerUnit = netCostPerUnit / (1 - margin);
    const totalRevenueZar = recommendedSellingPricePerUnit * qty;
    const totalGrossProfitZar = totalRevenueZar - netLandedCostZar;

    return {
      qty,
      foreignTotal,
      customsValueZar,
      statutoryUpliftZar,
      atvZar,
      customsDutyZar,
      importVatZar,
      freight,
      insurance,
      totalLocalLogistics,
      totalCashOutlay,
      netLandedCostZar,
      netCostPerUnit,
      recommendedSellingPricePerUnit,
      totalRevenueZar,
      totalGrossProfitZar,
    };
  }, [
    quantity, 
    exchangeRate, 
    unitPriceForeign, 
    freightZar, 
    insuranceZar, 
    dutyPercent, 
    portHandlingZar, 
    clearingFeeZar, 
    localTransportZar, 
    isVatRegistered, 
    targetMarginPercent
  ]);

  return (
    <>
      {/* ═══════════════════════════════════════════════════════════════
          SCREEN-ONLY INTERACTIVE WEB UI (HIDDEN DURING PRINT)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="print:hidden bg-slate-50 min-h-screen pt-28 pb-20 font-sans text-crmisa-navy">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Banner */}
          <div 
            style={{ 
              backgroundColor: '#091c3e', 
              backgroundImage: 'linear-gradient(135deg, #091c3e 0%, #0d2859 60%, #1c3c78 100%)' 
            }}
            className="text-white rounded-3xl p-8 sm:p-10 mb-8 shadow-2xl relative overflow-hidden border border-[#1c3c78]"
          >
            <div className="max-w-4xl relative z-10">
              
              {/* Top Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="px-3.5 py-1 bg-amber-400 text-[#091c3e] font-black text-xs uppercase tracking-wider rounded-full flex items-center gap-1.5 shadow-md">
                  <Sparkles className="w-3.5 h-3.5" /> SARS Customs Standard
                </span>
                <span className="px-3 py-1 bg-white/20 text-white font-bold text-xs rounded-full border border-white/30 backdrop-blur-sm">
                  VAT 15% • Incoterms 2020
                </span>
                <span className="px-3 py-1 bg-blue-500/30 text-blue-100 font-bold text-xs rounded-full border border-blue-400/40 backdrop-blur-sm">
                  Module 16 Practical Tool
                </span>
              </div>
              
              {/* Main Title */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-4 drop-shadow-sm leading-tight">
                South African Landed Cost & Customs Calculator
              </h1>
              
              {/* Description */}
              <p className="text-slate-100 text-sm sm:text-base leading-relaxed mb-6 font-medium max-w-3xl">
                Calculate the true landed cost of imported goods into South Africa. Automatically computes 
                customs duties, SARS statutory 10% uplift, 15% import VAT, clearing agent fees, and recommended 
                selling prices.
              </p>

              {/* Quick-Load Real-World Presets with Modal Triggers */}
              <div className="space-y-3 pt-2 border-t border-white/15">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-extrabold tracking-wider text-amber-300">
                    Load Real-World Example Scenarios:
                  </span>
                  <span className="text-[11px] text-slate-300 font-medium">(Click any scenario to open details & apply)</span>
                </div>
                
                <div className="flex flex-wrap gap-2.5">
                  {PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        applyPreset(p);
                        setSelectedScenarioModal(p);
                      }}
                      className="px-4 py-2.5 bg-white/15 hover:bg-white text-white hover:text-[#091c3e] rounded-xl text-xs font-bold transition-all border border-white/30 shadow-md flex items-center gap-2 cursor-pointer group active:scale-95"
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      <span>{p.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform opacity-80" />
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Scenario Details Modal */}
          {selectedScenarioModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
              <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative">
                
                <div 
                  style={{ 
                    backgroundColor: '#091c3e', 
                    backgroundImage: 'linear-gradient(135deg, #091c3e 0%, #0d2859 100%)' 
                  }}
                  className="p-6 text-white flex items-start justify-between relative"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2.5 py-0.5 bg-amber-400 text-slate-900 font-black text-[10px] uppercase rounded-md tracking-wider">
                        {selectedScenarioModal.badge}
                      </span>
                      <span className="text-xs text-slate-300 font-medium">
                        Incoterms: {selectedScenarioModal.incoterm}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      {selectedScenarioModal.name}
                    </h3>
                    <p className="text-xs text-slate-200 mt-1">
                      Route: {selectedScenarioModal.country} ➔ {selectedScenarioModal.port}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedScenarioModal(null)}
                    className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Scenario Background:</h4>
                    <p className="text-sm text-slate-700 leading-relaxed font-medium">
                      {selectedScenarioModal.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                    <div>
                      <span className="text-slate-500 font-semibold block">Quantity:</span>
                      <span className="font-extrabold text-crmisa-navy text-sm">{selectedScenarioModal.quantity.toLocaleString()} units</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block">Unit Price:</span>
                      <span className="font-extrabold text-crmisa-navy text-sm">{selectedScenarioModal.currency} {selectedScenarioModal.unitPriceForeign.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block">FX Rate:</span>
                      <span className="font-extrabold text-blue-700 text-sm">R {selectedScenarioModal.exchangeRate.toFixed(2)} / {selectedScenarioModal.currency}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-semibold block">Customs Duty:</span>
                      <span className="font-extrabold text-amber-600 text-sm">{selectedScenarioModal.dutyPercent}%</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                      Official Documents Required for Clearance:
                    </h4>
                    <div className="space-y-1.5">
                      {selectedScenarioModal.documents.map((doc, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-700 p-2 bg-slate-50 rounded-xl border border-slate-100">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{doc}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-2xl space-y-2 text-xs">
                    <div className="font-bold text-blue-900 flex items-center justify-between">
                      <span>Landed Calculation Applied:</span>
                      <span className="text-emerald-700 font-black text-sm">
                        Net Cost: R {calculations.netCostPerUnit.toFixed(2)} / unit
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed text-[11px]">
                      All numbers have been loaded into your calculator. You can adjust exchange rates, freight charges, or margins below.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedScenarioModal(null)}
                    className="px-5 py-2.5 bg-crmisa-navy hover:bg-crmisa-accentNavy text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                  >
                    Apply & Customize in Calculator
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* Main Grid: Inputs on Left (7 cols), Results Sticky on Right (5 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Form Inputs (Col 1-7) */}
            <div className="lg:col-span-7 space-y-6">

              {/* Card 1: Product & Supplier Invoice */}
              <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-sm">
                      1
                    </div>
                    <h3 className="text-base font-bold text-crmisa-navy">Product Invoice & Quantity (FOB)</h3>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">Free On Board</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Currency</label>
                    <select 
                      value={currency} 
                      onChange={(e) => handleCurrencyChange(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-crmisa-navy"
                    >
                      <option value="USD">USD ($) - US Dollar</option>
                      <option value="EUR">EUR (€) - Euro</option>
                      <option value="GBP">GBP (£) - British Pound</option>
                      <option value="CNY">CNY (¥) - Chinese Yuan</option>
                      <option value="ZAR">ZAR (R) - South African Rand</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Exchange Rate ({currency}/ZAR)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      value={exchangeRate}
                      onChange={(e) => setExchangeRate(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-crmisa-navy"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Quantity (Units)</label>
                    <input 
                      type="number" 
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-crmisa-navy"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Foreign Unit Price ({currency})</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      step="0.01"
                      value={unitPriceForeign}
                      onChange={(e) => setUnitPriceForeign(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-crmisa-navy pl-8"
                    />
                    <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-sm">
                      {currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : 'R'}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">Total Foreign Invoice:</span>
                  <span className="font-bold text-crmisa-navy">
                    {currency} {calculations.foreignTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-slate-400">|</span>
                  <span className="text-slate-600">Customs Value (ZAR):</span>
                  <span className="font-extrabold text-blue-700">
                    R {calculations.customsValueZar.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Card 2: Shipping, Freight & Insurance */}
              <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">
                      2
                    </div>
                    <h3 className="text-base font-bold text-crmisa-navy">Shipping & Marine Insurance</h3>
                  </div>
                  <div className="flex gap-1.5">
                    {["Sea", "Air", "Road"].map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setShippingMode(mode)}
                        className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 ${
                          shippingMode === mode 
                            ? "bg-crmisa-navy text-white" 
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {mode === "Sea" && <Ship className="w-3 h-3" />}
                        {mode === "Air" && <Plane className="w-3 h-3" />}
                        {mode === "Road" && <Truck className="w-3 h-3" />}
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">International Freight (ZAR)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-sm">R</span>
                      <input 
                        type="number" 
                        value={freightZar}
                        onChange={(e) => setFreightZar(e.target.value)}
                        className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-crmisa-navy"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">To Durban, Cape Town, or OR Tambo</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Marine / Cargo Insurance (ZAR)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-400 font-bold text-sm">R</span>
                      <input 
                        type="number" 
                        value={insuranceZar}
                        onChange={(e) => setInsuranceZar(e.target.value)}
                        className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-crmisa-navy"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">Transit risk coverage</span>
                  </div>
                </div>
              </div>

              {/* Card 3: SARS Customs Duties & Import VAT */}
              <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-sm">
                      3
                    </div>
                    <h3 className="text-base font-bold text-crmisa-navy">SARS Customs Duty & Import VAT (15%)</h3>
                  </div>
                  <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                    Section 13(2) VAT Act
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Customs Tariff Duty Rate (%)</label>
                  <div className="flex gap-2 mb-2">
                    {[0, 5, 10, 15, 20, 30, 45].map((rate) => (
                      <button
                        key={rate}
                        onClick={() => setDutyPercent(rate)}
                        className={`flex-1 py-1 text-xs font-bold rounded-lg border transition-all ${
                          Number(dutyPercent) === rate
                            ? "bg-amber-500 border-amber-600 text-white"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <input 
                      type="number" 
                      step="0.1"
                      value={dutyPercent}
                      onChange={(e) => setDutyPercent(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-crmisa-navy pr-8"
                    />
                    <Percent className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                  </div>
                </div>

                {/* SARS Tax Calculation Explanation Box */}
                <div className="bg-amber-50/60 border border-amber-200 p-4 rounded-xl text-xs space-y-2">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-amber-600" />
                    How SARS Calculates Import VAT in South Africa:
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    SARS does not apply 15% directly on invoice price. By law, SARS applies a statutory <strong>10% uplift</strong> on Customs Value before adding duty:
                  </p>
                  <div className="bg-white/80 p-2.5 rounded-lg font-mono text-[11px] text-slate-800 space-y-1">
                    <div>1. Statutory 10% Uplift: R {calculations.statutoryUpliftZar.toFixed(2)}</div>
                    <div>2. Added Tax Value (ATV): R {calculations.atvZar.toFixed(2)}</div>
                    <div className="font-bold text-crmisa-navy">3. Import VAT (15% of ATV): R {calculations.importVatZar.toFixed(2)}</div>
                  </div>
                </div>
              </div>

              {/* Card 4: Port & Local Clearing Fees */}
              <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm">
                      4
                    </div>
                    <h3 className="text-base font-bold text-crmisa-navy">Port Handling & Clearing Logistics (ZAR)</h3>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">Local Charges</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Port Terminal (Transnet)</label>
                    <input 
                      type="number" 
                      value={portHandlingZar}
                      onChange={(e) => setPortHandlingZar(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-crmisa-navy"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Clearing Agent Fee</label>
                    <input 
                      type="number" 
                      value={clearingFeeZar}
                      onChange={(e) => setClearingFeeZar(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-crmisa-navy"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Inland Delivery Cartage</label>
                    <input 
                      type="number" 
                      value={localTransportZar}
                      onChange={(e) => setLocalTransportZar(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-crmisa-navy"
                    />
                  </div>
                </div>
              </div>

              {/* Card 5: Business Settings & Profit Margin */}
              <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-sm">
                      5
                    </div>
                    <h3 className="text-base font-bold text-crmisa-navy">VAT Registration & Target Profit Margin</h3>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 gap-3">
                  <div>
                    <div className="font-bold text-sm text-crmisa-navy">Is your business VAT registered with SARS?</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      VAT registered companies claim back 15% import VAT as input credit on their VAT201 return.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsVatRegistered(!isVatRegistered)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 ${
                      isVatRegistered 
                        ? "bg-emerald-600 text-white" 
                        : "bg-slate-300 text-slate-700"
                    }`}
                  >
                    {isVatRegistered ? "YES (VAT Claimable)" : "NO (VAT is a Final Cost)"}
                  </button>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-700">Desired Gross Profit Margin</label>
                    <span className="text-xs font-extrabold text-blue-700">{targetMarginPercent}% Margin</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="80" 
                    value={targetMarginPercent}
                    onChange={(e) => setTargetMarginPercent(e.target.value)}
                    className="w-full accent-crmisa-navy cursor-pointer"
                  />
                </div>
              </div>

            </div>

            {/* Right Results Summary (Col 8-12, Sticky) */}
            <div className="lg:col-span-5 sticky top-28 space-y-6">

              <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
                
                {/* Header */}
                <div 
                  style={{ 
                    backgroundColor: '#091c3e', 
                    backgroundImage: 'linear-gradient(135deg, #091c3e 0%, #0d2859 100%)' 
                  }}
                  className="text-white p-6 sm:p-7"
                >
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300 block mb-1">
                    Cost Breakdown Summary
                  </span>
                  <div className="text-xs text-slate-200 mb-2">Total Cash Outlay Required:</div>
                  <div className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                    R {calculations.totalCashOutlay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="text-xs text-slate-200 mt-2 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Includes all products, freight, duties, SARS VAT & port fees</span>
                  </div>
                </div>

                {/* Key Financial KPIs */}
                <div className="p-6 space-y-4">
                  
                  <div className="p-4 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-500 font-semibold block">Net Landed Cost Per Unit</span>
                      <span className="text-2xl font-black text-crmisa-navy">
                        R {calculations.netCostPerUnit.toFixed(2)}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-lg">
                      {calculations.qty} units
                    </span>
                  </div>

                  <div className="p-4 bg-emerald-50/70 border border-emerald-100 rounded-2xl flex items-center justify-between">
                    <div>
                      <span className="text-xs text-emerald-700 font-semibold block">
                        Recommended Selling Price ({targetMarginPercent}% Margin)
                      </span>
                      <span className="text-2xl font-black text-emerald-800">
                        R {calculations.recommendedSellingPricePerUnit.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-emerald-600 block">Est. Total Profit</span>
                      <span className="text-sm font-bold text-emerald-700">
                        +R {Math.round(calculations.totalGrossProfitZar).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Step-by-Step Breakdown List */}
                  <div className="divide-y divide-slate-100 text-xs">
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-600">Product Invoice (FOB):</span>
                      <span className="font-semibold text-slate-900">R {calculations.customsValueZar.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-600">International Freight:</span>
                      <span className="font-semibold text-slate-900">R {calculations.freight.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-600">Marine Transit Insurance:</span>
                      <span className="font-semibold text-slate-900">R {calculations.insurance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-600">SARS Customs Duty ({dutyPercent}%):</span>
                      <span className="font-bold text-amber-600">R {calculations.customsDutyZar.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-600">SARS Import VAT (15% on ATV):</span>
                      <span className="font-bold text-blue-700">R {calculations.importVatZar.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="text-slate-600">Port & Clearing Logistics:</span>
                      <span className="font-semibold text-slate-900">R {calculations.totalLocalLogistics.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  {/* VAT Status Notice */}
                  <div className={`p-3 rounded-xl text-xs font-semibold ${
                    isVatRegistered 
                      ? "bg-slate-50 text-slate-700 border border-slate-200" 
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}>
                    {isVatRegistered ? (
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <strong>Input VAT Claimable:</strong> As a VAT-registered entity, you will recover <strong>R {calculations.importVatZar.toFixed(2)}</strong> from SARS. Your true net cost is <strong>R {calculations.netLandedCostZar.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>.
                        </div>
                      </div>
                    ) : (
                      <div>
                        <strong>Not VAT Registered:</strong> The 15% VAT of R {calculations.importVatZar.toFixed(2)} is a final expense and cannot be refunded by SARS.
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 flex gap-3">
                    <button
                      onClick={() => window.print()}
                      className="flex-1 py-3 bg-crmisa-navy hover:bg-crmisa-accentNavy text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print Costing Sheet</span>
                    </button>
                    <button
                      onClick={() => applyPreset(PRESETS[0])}
                      className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all flex items-center justify-center cursor-pointer"
                      title="Reset to default"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              </div>

              {/* Quick Educational Note */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-2">
                <div className="font-bold text-crmisa-navy flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-blue-700" />
                  Course Curriculum Integration
                </div>
                <p className="leading-relaxed">
                  This tool directly complements <strong>Module 16: Calculating the True Landed Cost</strong> and 
                  <strong> Module 5: The SAD 500 Declaration</strong>. It helps students verify landed costs before 
                  committing to international supplier orders.
                </p>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          OFFICIAL COMMERCIAL COSTING SHEET (PRINT-ONLY — 1 PAGE A4)
      ═══════════════════════════════════════════════════════════════ */}
      <div className="hidden print:block print-sheet font-sans text-slate-900 bg-white w-full mx-auto">
        
        {/* Document Header - Symmetrical Flex */}
        <div className="border-b-2 border-slate-900 pb-2 mb-3 flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <img src="/image.png" alt="CRMISA Logo" className="w-11 h-11 object-contain shrink-0" />
            <div>
              <h1 className="text-sm font-black tracking-tight text-slate-950 uppercase whitespace-nowrap">
                CRMISA IMPORT &amp; EXPORT ACADEMY
              </h1>
              <p className="text-[10px] font-semibold text-slate-600 leading-tight">
                South African International Trade &amp; Customs Training Institute
              </p>
              <p className="text-[8.5px] text-slate-500 leading-tight mt-0.5">
                Statutory Valuation Reference • SARS Customs &amp; Excise Act (Act 91 of 1964)
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-xs font-black text-slate-950 uppercase tracking-wider">
              COMMERCIAL COSTING SHEET
            </div>
            <div className="text-[10px] font-bold text-slate-700 mt-0.5">Ref: CRMISA-LCS-{new Date().getFullYear()}</div>
            <div className="text-[9px] text-slate-500">Date: {new Date().toLocaleDateString('en-ZA', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
          </div>
        </div>

        {/* 1. Symmetrical Key-Value Profile Cards */}
        <div className="mb-3 grid grid-cols-2 gap-3 w-full">
          <div className="bg-slate-50/80 rounded-lg border border-slate-300 overflow-hidden flex flex-col justify-between">
            <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 flex items-center justify-between">
              <span className="text-[9.5px] font-black uppercase tracking-wider text-slate-900">1. Product &amp; Supply Profile</span>
              <span className="text-[8.5px] font-bold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">{currentScenarioName}</span>
            </div>
            <div className="p-2 space-y-1 text-[9.5px]">
              <div className="flex justify-between items-center border-b border-slate-200/60 pb-1">
                <span className="text-slate-500 font-medium">Quantity / Volume:</span>
                <span className="font-bold text-slate-900">{calculations.qty.toLocaleString()} units</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200/60 pb-1">
                <span className="text-slate-500 font-medium">Foreign Unit Price:</span>
                <span className="font-bold text-slate-900">{currency}&nbsp;{Number(unitPriceForeign).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200/60 pb-1">
                <span className="text-slate-500 font-medium">Foreign Invoice Total (FOB):</span>
                <span className="font-bold text-slate-900">{currency}&nbsp;{calculations.foreignTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center pt-0.5">
                <span className="text-slate-500 font-medium">Currency &amp; FX Rate:</span>
                <span className="font-black text-blue-900">{currency}&nbsp;1.00 = R&nbsp;{Number(exchangeRate).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50/80 rounded-lg border border-slate-300 overflow-hidden flex flex-col justify-between">
            <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 flex items-center justify-between">
              <span className="text-[9.5px] font-black uppercase tracking-wider text-slate-900">2. Customs &amp; Transit Profile</span>
              <span className="text-[8.5px] font-bold text-blue-900 bg-white px-2 py-0.5 rounded border border-slate-200">FOB Valuation</span>
            </div>
            <div className="p-2 space-y-1 text-[9.5px]">
              <div className="flex justify-between items-center border-b border-slate-200/60 pb-1">
                <span className="text-slate-500 font-medium">Customs Value (V.D. in ZAR):</span>
                <span className="font-black text-blue-900">R&nbsp;{calculations.customsValueZar.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200/60 pb-1">
                <span className="text-slate-500 font-medium">Transport Mode &amp; Port:</span>
                <span className="font-bold text-slate-900">{shippingMode} Freight • Durban / JNB</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-200/60 pb-1">
                <span className="text-slate-500 font-medium">Customs Tariff Duty Rate:</span>
                <span className="font-bold text-amber-800">{dutyPercent}% Customs Duty</span>
              </div>
              <div className="flex justify-between items-center pt-0.5">
                <span className="text-slate-500 font-medium">SARS VAT Status:</span>
                <span className={`font-bold ${isVatRegistered ? 'text-emerald-700' : 'text-slate-900'}`}>
                  {isVatRegistered ? 'Registered (Input Claimable)' : 'Not Registered (Final Cost)'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Structured Ledger Table with Fixed Column Widths and No Wrapping */}
        <div className="mb-3 w-full">
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-900 mb-1.5">
            3. Landed Expense &amp; SARS Duty Itemization
          </div>
          <table className="w-full text-left text-[9.5px] border-collapse border border-slate-300 table-fixed">
            <colgroup>
              <col style={{ width: '42%' }} />
              <col style={{ width: '36%' }} />
              <col style={{ width: '22%' }} />
            </colgroup>
            <thead>
              <tr className="border-b-2 border-slate-900 bg-slate-100 text-slate-800 font-bold uppercase text-[9px]">
                <th className="py-2 px-3 border-r border-slate-300">Expense Element</th>
                <th className="py-2 px-3 border-r border-slate-300">Calculation Basis / Notes</th>
                <th className="py-2 px-3 text-right">Amount (ZAR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="py-1.5 px-3 font-bold text-slate-900 border-r border-slate-200">Product Customs Value (FOB)</td>
                <td className="py-1.5 px-3 text-slate-600 border-r border-slate-200">{currency}&nbsp;{calculations.foreignTotal.toFixed(2)} converted @ R&nbsp;{Number(exchangeRate).toFixed(2)}</td>
                <td className="py-1.5 px-3 text-right font-bold text-slate-900 whitespace-nowrap">R&nbsp;{calculations.customsValueZar.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <td className="py-1.5 px-3 font-bold text-slate-900 border-r border-slate-200">Customs Tariff Duty ({dutyPercent}%)</td>
                <td className="py-1.5 px-3 text-slate-600 border-r border-slate-200">Assessed on FOB Customs Value</td>
                <td className="py-1.5 px-3 text-right font-bold text-amber-800 whitespace-nowrap">R&nbsp;{calculations.customsDutyZar.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <td className="py-1.5 px-3 font-bold text-blue-900 border-r border-slate-200">
                  SARS Import VAT (15%)
                  <span className="block font-normal text-[8.5px] text-slate-500">Section 13(2) (10% Statutory Uplift applied)</span>
                </td>
                <td className="py-1.5 px-3 text-slate-600 border-r border-slate-200">15% on Added Tax Value (ATV: R&nbsp;{calculations.atvZar.toLocaleString(undefined, { minimumFractionDigits: 2 })})</td>
                <td className="py-1.5 px-3 text-right font-black text-blue-900 whitespace-nowrap">R&nbsp;{calculations.importVatZar.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <td className="py-1.5 px-3 font-medium text-slate-900 border-r border-slate-200">International Freight Carriage</td>
                <td className="py-1.5 px-3 text-slate-600 border-r border-slate-200">{shippingMode} cargo transport to South African port</td>
                <td className="py-1.5 px-3 text-right font-semibold text-slate-900 whitespace-nowrap">R&nbsp;{calculations.freight.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <td className="py-1.5 px-3 font-medium text-slate-900 border-r border-slate-200">Marine / Cargo Transit Insurance</td>
                <td className="py-1.5 px-3 text-slate-600 border-r border-slate-200">Comprehensive marine loss &amp; cargo protection</td>
                <td className="py-1.5 px-3 text-right font-semibold text-slate-900 whitespace-nowrap">R&nbsp;{calculations.insurance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              </tr>
              <tr>
                <td className="py-1.5 px-3 font-medium text-slate-900 border-r border-slate-200">Port Wharfage &amp; Clearing Agent Logistics</td>
                <td className="py-1.5 px-3 text-slate-600 border-r border-slate-200">Transnet port terminal handling, SAD 500 entry &amp; cartage</td>
                <td className="py-1.5 px-3 text-right font-semibold text-slate-900 whitespace-nowrap">R&nbsp;{calculations.totalLocalLogistics.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              </tr>
              <tr className="border-t-2 border-slate-900 bg-slate-100">
                <td colSpan={2} className="py-2 px-3 font-black text-xs text-slate-950 uppercase border-r border-slate-300">
                  TOTAL CASH OUTLAY TO CLEAR &amp; RECEIVE SHIPMENT:
                </td>
                <td className="py-2 px-3 text-right font-black text-xs text-slate-950 whitespace-nowrap bg-slate-200">
                  <span className="whitespace-nowrap inline-block">
                    R&nbsp;{calculations.totalCashOutlay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 3. Spacious Commercial Economics Summary (3 Cards with Perfect Symmetrical Alignment) */}
        <div className="mb-3 w-full">
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-900 mb-1.5">
            4. Commercial Pricing &amp; Unit Profitability
          </div>
          <div className="grid grid-cols-3 gap-3 w-full">
            <div className="p-2.5 bg-slate-50/80 rounded-lg border border-slate-300 text-center flex flex-col justify-between h-[74px]">
              <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider block">Net Landed Cost / Unit</span>
              <span className="text-lg font-black text-slate-950 whitespace-nowrap leading-none">
                R&nbsp;{calculations.netCostPerUnit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-[8.5px] text-slate-500 font-medium block">
                {isVatRegistered ? 'Excludes recoverable VAT' : 'Includes 15% VAT'}
              </span>
            </div>

            <div className="p-2.5 bg-slate-50/80 rounded-lg border border-slate-300 text-center flex flex-col justify-between h-[74px]">
              <span className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider block">Target Profit Margin</span>
              <span className="text-lg font-black text-blue-900 whitespace-nowrap leading-none">
                {targetMarginPercent}%
              </span>
              <span className="text-[8.5px] text-slate-500 font-medium block">
                Commercial Gross Margin
              </span>
            </div>

            <div className="p-2.5 bg-emerald-50/80 rounded-lg border-2 border-emerald-500 text-center flex flex-col justify-between h-[74px]">
              <span className="text-[9.5px] text-emerald-800 font-bold uppercase tracking-wider block">Recommended Selling Price</span>
              <span className="text-lg font-black text-emerald-900 whitespace-nowrap leading-none">
                R&nbsp;{calculations.recommendedSellingPricePerUnit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-[8.5px] text-emerald-700 font-bold block whitespace-nowrap">
                Est. Total Profit: +R&nbsp;{Math.round(calculations.totalGrossProfitZar).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* 4. Required Customs Documents & Compliance Footnote */}
        <div className="w-full border border-slate-300 rounded-lg p-2.5 bg-slate-50/60">
          <div className="font-bold text-slate-900 text-[9.5px] uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Official Customs Clearance Documents Checklist:</span>
            <span className="text-[8px] text-slate-500 font-normal normal-case">Required for SARS SAD 500 Entry &amp; Wharfage</span>
          </div>
          <div className="grid grid-cols-3 gap-x-3 gap-y-0.5 text-slate-700 text-[8.5px] font-semibold border-b border-slate-200 pb-1.5 mb-1.5">
            <span>☑ SARS SAD 500 Declaration</span>
            <span>☑ Commercial Invoice &amp; Packing List</span>
            <span>☑ Bill of Lading (B/L) / Airway Bill</span>
            <span>☑ SARS RLA Importer Registration</span>
            <span>☑ Certificate of Origin (where applicable)</span>
            <span>☑ Marine / Transit Cargo Insurance</span>
          </div>
          <p className="text-[7.5px] text-slate-400 italic leading-snug">
            Notice: Generated by the CRMISA Trade Calculation Engine for commercial and educational evaluation in compliance with the South African Revenue Service (SARS) Customs &amp; Excise Act (Act 91 of 1964) and Value-Added Tax Act No. 89 of 1991. Commercial freight and currency rates are subject to market conditions.
          </p>
        </div>

      </div>
    </>
  );
}
