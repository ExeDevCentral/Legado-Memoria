import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Landmark, RotateCcw, Phone } from 'lucide-react';
import { INSTITUTIONAL_CONFIG } from '../../data/archiveData';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Colección Patrimonial Chile] Error inesperado en la sala digital:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex items-center justify-center p-6 font-serif"
        >
          <div className="max-w-lg w-full bg-[#FFFFFF] border-2 border-[#9E7B3B]/60 rounded-2xl p-8 sm:p-10 shadow-xl text-center space-y-6">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#FAF7F2] border-2 border-[#9E7B3B] flex items-center justify-center text-[#9E7B3B]">
              <Landmark className="w-7 h-7" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <p className="font-cinzel text-xs font-bold uppercase tracking-widest text-[#856428]">
                Sala de Exhibición Digital · Aviso de Conservación
              </p>
              <h1 className="font-cinzel text-2xl font-bold text-[#1C1917]">
                Interrupción Temporal del Catálogo
              </h1>
              <p className="text-base text-[#57534E] leading-relaxed">
                Ocurrió un inconveniente inesperado al presentar esta sala del archivo patrimonial. Puede recargar la página para restablecer la exhibición de inmediato.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:w-auto px-6 py-3 bg-[#1C1917] hover:bg-[#6D2128] text-[#FAF7F2] rounded-md font-cinzel text-xs font-bold tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Recargar Exhibición</span>
              </button>

              <a
                href={`tel:${INSTITUTIONAL_CONFIG.phone}`}
                className="w-full sm:w-auto px-6 py-3 bg-[#FAF7F2] hover:bg-[#EFE8DB] border border-[#9E7B3B]/50 text-[#1C1917] rounded-md font-serif text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#9E7B3B]" aria-hidden="true" />
                <span>{INSTITUTIONAL_CONFIG.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
