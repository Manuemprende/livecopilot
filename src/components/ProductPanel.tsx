import React, { useState } from 'react';
import { Product } from '../types';
import { 
  Link, Sparkles, RefreshCw, Upload, AlertCircle, ShoppingBag, Check, 
  Maximize2, Minimize2, Globe, X, Sliders, Plus, Minus, Info
} from 'lucide-react';

export const COUNTRIES_CURRENCIES = [
  { code: 'CLP', name: 'Chile', flag: '🇨🇱', symbol: '$' },
  { code: 'ARS', name: 'Argentina', flag: '🇦🇷', symbol: '$' },
  { code: 'BRL', name: 'Brasil', flag: '🇧🇷', symbol: 'R$' },
  { code: 'MXN', name: 'México', flag: '🇲🇽', symbol: '$' },
  { code: 'COP', name: 'Colombia', flag: '🇨🇴', symbol: '$' },
  { code: 'PEN', name: 'Perú', flag: '🇵🇪', symbol: 'S/.' },
  { code: 'USD', name: 'Dólar', flag: '🇺🇸', symbol: '$' },
  { code: 'UYU', name: 'Uruguay', flag: '🇺🇾', symbol: '$' },
];

export const DEMO_PRODUCT: Product = {
  title: "Soporte Magnético Premium de Auto para Celular",
  price: "18500",
  currency: "ARS",
  stock: "25 unidades",
  url: "https://articulo.mercadolibre.com.ar/MLA-12345678-soporte-magnetico-premium",
  description: "Soporte de aluminio reforzado con 6 imanes de neodimio N52 de máxima potencia. Se agarra con fuerza industrial a la rejilla de ventilación de cualquier vehículo.",
  benefits: "Imanes N52 ultra potentes que no se caen con baches, Rotación libre de 360 grados, Instalación instantánea con una mano, Viene con láminas de protección anti-rayas.",
  objections: "¿Se cae en calles empedradas? Absolutamente no, probado en terrenos extremos. ¿Interfiere con la señal? Los imanes están blindados y no afectan el GPS ni la señal celular.",
  shipping: "Envío gratis a domicilio en todo el país si compras antes de que termine el live.",
  warranty: "Garantía total de fábrica por 6 meses y devolución sin cargo.",
  discount: "15% de descuento exclusivo usando el cupón LIVEMAGNET durante esta transmisión.",
  targetAudience: "Conductores de Uber/Didi, familias que viajan, profesionales que usan mucho el GPS y trabajadores en ruta."
};

interface ProductPanelProps {
  activeProduct: Product;
  onChangeProduct: (product: Product) => void;
}

export default function ProductPanel({ activeProduct, onChangeProduct }: ProductPanelProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNotification, setShowNotification] = useState(false);
  const [isZoomModalOpen, setIsZoomModalOpen] = useState(false);
  const [zoomFontSize, setZoomFontSize] = useState(24); // default 24px in the modal


  const handleScrape = async () => {
    if (!url) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/product-from-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await response.json();
      if (data.success && data.product) {
        // Merge with existing fields to not lose default values
        onChangeProduct({
          ...activeProduct,
          title: data.product.title || activeProduct.title,
          price: data.product.price || activeProduct.price,
          currency: data.product.currency || activeProduct.currency,
          description: data.product.description || activeProduct.description,
          url: data.product.url || url,
          imageUrl: data.product.imageUrl || activeProduct.imageUrl,
          benefits: activeProduct.benefits || "Beneficios de alta calidad",
          objections: activeProduct.objections || "Sin objeciones comunes",
          shipping: activeProduct.shipping || "Envío rápido",
          warranty: activeProduct.warranty || "Garantía de fábrica",
          discount: activeProduct.discount || "Precio especial en el live",
          targetAudience: activeProduct.targetAudience || "Público general"
        });
        setUrl('');
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3000);
      } else {
        setError(data.error || 'No se pudo leer el enlace. Verifica e intenta de nuevo.');
      }
    } catch (err) {
      setError('Ocurrió un error de red al intentar extraer los datos.');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (field: keyof Product, value: string) => {
    onChangeProduct({
      ...activeProduct,
      [field]: value
    });
  };

  const loadDemo = () => {
    onChangeProduct(DEMO_PRODUCT);
  };

  return (
    <div id="product-panel" className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 shadow-xl">
      <div className="flex items-center justify-between mb-3 border-b border-slate-800/60 pb-2">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
          <ShoppingBag className="w-4 h-4 text-blue-400" />
          Producto Activo
        </h2>
        <button
          onClick={loadDemo}
          className="text-[10px] font-bold px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-blue-400 hover:text-blue-300 rounded border border-slate-700 transition duration-150 flex items-center gap-1 cursor-pointer uppercase"
        >
          <Sparkles className="w-3 h-3" />
          Cargar Demo
        </button>
      </div>

      {/* Scraper Input */}
      <div className="mb-4 bg-slate-950 p-3 rounded-lg border border-slate-800">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
          <Link className="w-3.5 h-3.5 text-blue-400" />
          Escanear URL de Mercado Libre
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            id="meli-url-input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Pegar enlace de publicación..."
            className="flex-1 bg-slate-900 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 placeholder-slate-600 transition"
          />
          <button
            onClick={handleScrape}
            disabled={loading || !url}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold transition disabled:opacity-50 disabled:hover:bg-blue-600 flex items-center gap-1 cursor-pointer uppercase shadow-lg shadow-blue-500/10"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            Extraer
          </button>
        </div>

        {error && (
          <div className="mt-2 text-xs text-rose-400 flex items-start gap-1">
            <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {showNotification && (
          <div className="mt-2 text-xs text-emerald-400 flex items-center gap-1">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>¡Producto importado exitosamente!</span>
          </div>
        )}
      </div>

      {/* Manual product form */}
      <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
        <div className="flex items-center justify-between">
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Título de la Publicación</label>
          <button 
            type="button" 
            onClick={() => setIsZoomModalOpen(true)}
            className="text-[10px] text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 cursor-pointer transition uppercase"
          >
            <Maximize2 className="w-3 h-3" /> Ampliar Vista
          </button>
        </div>
        <div>
          <input
            type="text"
            id="prod-title"
            value={activeProduct.title}
            onClick={() => setIsZoomModalOpen(true)}
            onChange={(e) => handleFieldChange('title', e.target.value)}
            className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition cursor-pointer hover:border-slate-700"
            placeholder="Ej: Auriculares Inalámbricos Bluetooth 5.3"
            title="Haz clic para editar en pantalla gigante"
            readOnly
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Precio</label>
            <input
              type="text"
              id="prod-price"
              value={activeProduct.price}
              onClick={() => setIsZoomModalOpen(true)}
              onChange={(e) => handleFieldChange('price', e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition font-mono cursor-pointer hover:border-slate-700"
              placeholder="Ej: 24500"
              title="Haz clic para editar en pantalla gigante"
              readOnly
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 text-center">Moneda</label>
            <input
              type="text"
              id="prod-currency"
              value={activeProduct.currency}
              onClick={() => setIsZoomModalOpen(true)}
              onChange={(e) => handleFieldChange('currency', e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition text-center font-mono cursor-pointer hover:border-slate-700"
              placeholder="ARS"
              title="Haz clic para editar en pantalla gigante"
              readOnly
            />
          </div>
        </div>

        {/* Latin American Currencies quick selectors */}
        <div className="bg-slate-950/40 p-2 border border-slate-850 rounded">
          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5 flex items-center gap-1">
            <Globe className="w-3 h-3 text-blue-400" /> Auto-seleccionar Moneda / País
          </span>
          <div className="flex flex-wrap gap-1">
            {COUNTRIES_CURRENCIES.map((country) => (
              <button
                key={country.code}
                type="button"
                onClick={() => {
                  onChangeProduct({
                    ...activeProduct,
                    currency: country.code
                  });
                }}
                className={`px-1.5 py-1 rounded text-[9px] font-extrabold flex items-center gap-1 transition cursor-pointer border ${
                  activeProduct.currency === country.code
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/15'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{country.flag}</span>
                <span>{country.code}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Stock Disponible</label>
            <input
              type="text"
              id="prod-stock"
              value={activeProduct.stock}
              onClick={() => setIsZoomModalOpen(true)}
              onChange={(e) => handleFieldChange('stock', e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition cursor-pointer"
              placeholder="Ej: 15 unidades"
              readOnly
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Descuento Especial</label>
            <input
              type="text"
              id="prod-discount"
              value={activeProduct.discount}
              onClick={() => setIsZoomModalOpen(true)}
              onChange={(e) => handleFieldChange('discount', e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition cursor-pointer"
              placeholder="Ej: 10% OFF"
              readOnly
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Descripción Breve</label>
          <textarea
            id="prod-desc"
            value={activeProduct.description}
            onClick={() => setIsZoomModalOpen(true)}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            rows={2}
            className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition resize-none cursor-pointer hover:border-slate-700"
            placeholder="Características clave del producto..."
            title="Haz clic para editar en pantalla gigante"
            readOnly
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Beneficios Principales</label>
          <textarea
            id="prod-benefits"
            value={activeProduct.benefits}
            onClick={() => setIsZoomModalOpen(true)}
            onChange={(e) => handleFieldChange('benefits', e.target.value)}
            rows={2}
            className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition resize-none cursor-pointer hover:border-slate-700"
            placeholder="Beneficio 1, Beneficio 2, Beneficio 3..."
            title="Haz clic para editar en pantalla gigante"
            readOnly
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Objeciones y Respuestas</label>
          <textarea
            id="prod-objections"
            value={activeProduct.objections}
            onClick={() => setIsZoomModalOpen(true)}
            onChange={(e) => handleFieldChange('objections', e.target.value)}
            rows={2}
            className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition resize-none cursor-pointer hover:border-slate-700"
            placeholder="Ej: ¿Tiene envío rápido? Sí, se despacha hoy mismo."
            title="Haz clic para editar en pantalla gigante"
            readOnly
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Detalles de Envío</label>
          <input
            type="text"
            id="prod-shipping"
            value={activeProduct.shipping}
            onClick={() => setIsZoomModalOpen(true)}
            onChange={(e) => handleFieldChange('shipping', e.target.value)}
            className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition cursor-pointer"
            placeholder="Ej: Envío gratis a todo el país"
            readOnly
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Garantía</label>
            <input
              type="text"
              id="prod-warranty"
              value={activeProduct.warranty}
              onClick={() => setIsZoomModalOpen(true)}
              onChange={(e) => handleFieldChange('warranty', e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition cursor-pointer"
              placeholder="Ej: 3 meses de garantía"
              readOnly
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Público Objetivo</label>
            <input
              type="text"
              id="prod-audience"
              value={activeProduct.targetAudience}
              onClick={() => setIsZoomModalOpen(true)}
              onChange={(e) => handleFieldChange('targetAudience', e.target.value)}
              className="w-full bg-slate-950 text-xs text-slate-200 border border-slate-800 rounded px-2.5 py-1 focus:outline-none focus:border-blue-500/50 transition cursor-pointer"
              placeholder="Ej: Conductores, Uber, Viajeros"
              readOnly
            />
          </div>
        </div>
      </div>

      {/* POP-UP GIANT PRODUCT EDITOR MODAL */}
      {isZoomModalOpen && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-[9999] flex flex-col p-6 animate-in fade-in zoom-in duration-200 overflow-y-auto">
          <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col">
            
            {/* Header of Modal */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-600/10 text-blue-400 rounded-lg border border-blue-500/20">
                  <Maximize2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                    Editor de Producto en Pantalla Gigante
                  </h3>
                  <p className="text-xs text-slate-400">Optimizado para alta visibilidad y edición rápida durante transmisiones en vivo.</p>
                </div>
              </div>

              {/* Font controls and Close button */}
              <div className="flex items-center gap-3">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-1.5 flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase px-1">Letra:</span>
                  <button
                    type="button"
                    onClick={() => setZoomFontSize(prev => Math.max(14, prev - 2))}
                    className="p-1 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded cursor-pointer transition border border-slate-800"
                    title="Reducir tamaño"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-mono font-bold text-blue-400 min-w-[2.5rem] text-center">{zoomFontSize}px</span>
                  <button
                    type="button"
                    onClick={() => setZoomFontSize(prev => Math.min(48, prev + 2))}
                    className="p-1 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded cursor-pointer transition border border-slate-800"
                    title="Aumentar tamaño"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsZoomModalOpen(false)}
                  className="p-2 bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-lg cursor-pointer transition flex items-center gap-1 font-bold text-xs uppercase"
                >
                  <X className="w-4 h-4" /> Cerrar
                </button>
              </div>
            </div>

            {/* Quick Country / Currency selection inside Zoom Modal */}
            <div className="mb-4 bg-slate-900 p-4 border border-slate-800 rounded-xl">
              <span className="text-xs font-extrabold text-blue-400 uppercase tracking-widest block mb-2 flex items-center gap-1.5">
                <Globe className="w-4 h-4" /> Selección Rápida de Moneda y País (Sin escribir)
              </span>
              <p className="text-[11px] text-slate-400 mb-3">Haz clic en tu país para configurar la moneda automáticamente en un tamaño de texto legible.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {COUNTRIES_CURRENCIES.map((country) => (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => {
                      onChangeProduct({
                        ...activeProduct,
                        currency: country.code
                      });
                    }}
                    className={`py-3 px-3 rounded-lg text-xs font-extrabold flex items-center justify-between transition cursor-pointer border ${
                      activeProduct.currency === country.code
                        ? 'bg-blue-600 border-blue-500 text-white shadow-xl shadow-blue-600/20 scale-[1.02]'
                        : 'bg-slate-950 border-slate-850 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{country.flag}</span>
                      <span className="font-sans font-bold">{country.name}</span>
                    </div>
                    <span className="font-mono bg-slate-950/40 px-1.5 py-0.5 rounded text-[10px]">{country.code}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Main scrollable edit form */}
            <div className="flex-1 space-y-5 overflow-y-auto pr-2 pb-6">
              
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Título del Producto</label>
                <input
                  type="text"
                  value={activeProduct.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 transition font-medium"
                  style={{ fontSize: `${zoomFontSize}px` }}
                  placeholder="Escribe el nombre del producto..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Precio de Venta</label>
                  <input
                    type="text"
                    value={activeProduct.price}
                    onChange={(e) => handleFieldChange('price', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-emerald-400 font-mono focus:outline-none focus:border-blue-500 transition font-bold"
                    style={{ fontSize: `${zoomFontSize}px` }}
                    placeholder="Ej: 19990"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Moneda (Código)</label>
                  <input
                    type="text"
                    value={activeProduct.currency}
                    onChange={(e) => handleFieldChange('currency', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-blue-400 font-mono focus:outline-none focus:border-blue-500 transition font-bold"
                    style={{ fontSize: `${zoomFontSize}px` }}
                    placeholder="Ej: CLP, ARS, MXN, USD"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Descripción del Producto</label>
                <textarea
                  value={activeProduct.description}
                  onChange={(e) => handleFieldChange('description', e.target.value)}
                  rows={4}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-blue-500 transition leading-relaxed font-normal"
                  style={{ fontSize: `${zoomFontSize}px` }}
                  placeholder="Escribe los detalles o descripción clave..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Beneficios del Producto</label>
                <textarea
                  value={activeProduct.benefits}
                  onChange={(e) => handleFieldChange('benefits', e.target.value)}
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-blue-500 transition leading-relaxed"
                  style={{ fontSize: `${zoomFontSize}px` }}
                  placeholder="Escribe los beneficios, separados por comas..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Objeciones y Respuestas Comerciales</label>
                <textarea
                  value={activeProduct.objections}
                  onChange={(e) => handleFieldChange('objections', e.target.value)}
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-amber-300 focus:outline-none focus:border-blue-500 transition leading-relaxed"
                  style={{ fontSize: `${zoomFontSize}px` }}
                  placeholder="Preguntas frecuentes con sus respuestas persuasivas..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Stock</label>
                  <input
                    type="text"
                    value={activeProduct.stock}
                    onChange={(e) => handleFieldChange('stock', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 transition"
                    style={{ fontSize: `${zoomFontSize}px` }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Descuento</label>
                  <input
                    type="text"
                    value={activeProduct.discount}
                    onChange={(e) => handleFieldChange('discount', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-purple-400 focus:outline-none focus:border-blue-500 transition font-bold"
                    style={{ fontSize: `${zoomFontSize}px` }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Envío</label>
                  <input
                    type="text"
                    value={activeProduct.shipping}
                    onChange={(e) => handleFieldChange('shipping', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-cyan-400 focus:outline-none focus:border-blue-500 transition"
                    style={{ fontSize: `${zoomFontSize}px` }}
                  />
                </div>
              </div>

            </div>

            {/* Footer of Modal */}
            <div className="border-t border-slate-800 pt-4 mt-auto flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsZoomModalOpen(false)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-extrabold text-sm uppercase tracking-wider transition shadow-xl shadow-blue-600/10 cursor-pointer"
              >
                Aplicar y Guardar Cambios
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
