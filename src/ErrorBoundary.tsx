import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('❌ Error caught by boundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-red-600 to-pink-600 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">😕</div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Oups ! Une erreur s'est produite
              </h1>
              <p className="text-gray-600">
                Quelque chose s'est mal passé. Veuillez rafraîchir la page.
              </p>
            </div>
            
            {this.state.error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 mb-6">
                <h3 className="font-bold text-red-800 mb-2">Détails de l'erreur :</h3>
                <pre className="text-sm text-red-700 overflow-auto">
                  {this.state.error.toString()}
                </pre>
              </div>
            )}
            
            <div className="flex gap-4">
              <button
                onClick={() => window.location.reload()}
                className="flex-1 py-3 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-2xl font-semibold hover:shadow-xl transition-all"
              >
                🔄 Rafraîchir la page
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="flex-1 py-3 border-2 border-rose-300 text-rose-600 rounded-2xl font-semibold hover:bg-rose-50 transition-all"
              >
                🏠 Retour à l'accueil
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
