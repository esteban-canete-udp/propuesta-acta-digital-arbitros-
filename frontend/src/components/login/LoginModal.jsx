import { useEffect } from 'react';

function LoginModal({ abierto, cerrarModal }) {
    useEffect(() => {
        function detectarEscape(evento) {
            if (evento.key === 'Escape' && abierto) {
                cerrarModal();
            }
        }
        document.addEventListener('keydown', detectarEscape);
        return () => document.removeEventListener('keydown', detectarEscape);
    }, [abierto, cerrarModal]);

    return (
        <div className={`modal-overlay${abierto ? ' active' : ''}`} id="loginModal"
            onClick={evento => {
                if (evento.target === evento.currentTarget) cerrarModal();
            }}>
            <div className="modal-card">
                <div className="modal-header">
                    <h3 className="modal-title">Selecciona tu rol</h3>
                    <button className="btn-close" id="closeModalBtn" aria-label="Cerrar" onClick={cerrarModal}>&times;</button>
                </div>
                <div className="role-options">
                    <button className="btn-role" type="button">Árbitros</button>
                    <button className="btn-role" type="button">Coordinador</button>
                    <button className="btn-role" type="button">Administrador</button>
                </div>
            </div>
        </div>
    );
}

export default LoginModal;
