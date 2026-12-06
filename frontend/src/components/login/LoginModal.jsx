import { useState, useEffect } from 'react';
import {
    registrarUsuario,
    iniciarSesion
} from '../../backend_comunicacion/auth.service.js';

function LoginModal({ abierto, cerrarModal, onLogin }) {
    const [vista, setVista] = useState('inicio'); // 'inicio' | 'login' | 'registro'
    const [usuario, setUsuario] = useState('');
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        function detectarEscape(evento) {
            if (evento.key === 'Escape' && abierto) {
                manejarCerrar();
            }
        }
        document.addEventListener('keydown', detectarEscape);
        return () => document.removeEventListener('keydown', detectarEscape);
    }, [abierto]);

    function limpiarCampos() {
        setUsuario('');
        setCorreo('');
        setPassword('');
        setConfirmarPassword('');
        setError('');
        setEnviando(false);
    }

    function manejarCerrar() {
        setVista('inicio');
        limpiarCampos();
        cerrarModal();
    }

async function manejarLogin(evento) {

    evento.preventDefault();

    if (enviando) {
        return;
    }

    if (!usuario.trim() || !password.trim()) {

        setError('Ingresar correo y contraseña.');

        return;

    }

    try {

        setEnviando(true);
        setError('');

        const datosUsuario = await iniciarSesion(
            usuario.trim(),
            password
        );

        onLogin(datosUsuario);

        manejarCerrar();

    } catch (err) {

        setError(
            err.message || 'Error al iniciar sesion'
        );

    } finally {

        setEnviando(false);

    }
}


    async function manejarRegistro(evento) {
        evento.preventDefault();
        if (!usuario.trim() || !correo.trim() || !password.trim() || !confirmarPassword.trim()) {
            setError('Completa todos los campos para registrarte.');
            return;
        }

        if (password !== confirmarPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        const nuevoUsuario = {
            usuario: usuario.trim(),
            correo: correo.trim(),
            password,
        };

        try {
            setEnviando(true);
            setError('');
            await registrarUsuario(nuevoUsuario);
            manejarCerrar();
        } catch (err) {
            setError(err.message || 'Error al conectar con el servidor.');
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div
            className={`modal-overlay${abierto ? ' active' : ''}`}
            id="loginModal"
            onClick={(evento) => {
                if (evento.target === evento.currentTarget) manejarCerrar();
            }}
        >
            <div className="modal-card">
                {vista === 'inicio' && (
                    <div className="role-options">
                        <button
                            className="btn-role"
                            type="button"
                            onClick={() => {
                                limpiarCampos();
                                setVista('login');
                            }}
                        >
                            Iniciar sesión
                        </button>
                        <button
                            className="btn-role"
                            type="button"
                            onClick={() => {
                                limpiarCampos();
                                setVista('registro');
                            }}
                        >
                            Registrarse
                        </button>
                    </div>
                )}

                {vista === 'login' && (
                    <form className="login-form" onSubmit={manejarLogin}>
                        <div className="form-group">
                            <label htmlFor="login-usuario">Correo</label>
                            <input
                                id="login-usuario"
                                type="text"
                                placeholder="Tu usuario"
                                value={usuario}
                                onChange={(e) => {
                                    setUsuario(e.target.value);
                                    setError('');
                                }}
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="login-password">Contraseña</label>
                            <input
                                id="login-password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setError('');
                                }}
                            />
                        </div>

                        {error && <p className="login-error">{error}</p>}

                        <div className="login-actions">
                            <button
                                type="button"
                                className="btn-volver"
                                onClick={() => {
                                    limpiarCampos();
                                    setVista('inicio');
                                }}
                            >
                                ← Volver
                            </button>
                            <button
                            type="submit"
                            className="btn-submit-login"
                            disabled={enviando}
                        >                        
    {enviando ? 'Ingresando...' : 'Entrar'}
</button>
                        </div>
                    </form>
                )}

                {vista === 'registro' && (
                    <form className="login-form" onSubmit={manejarRegistro}>
                        <div className="form-group">
                            <label htmlFor="reg-usuario">Usuario</label>
                            <input
                                id="reg-usuario"
                                type="text"
                                placeholder="Elige un usuario"
                                value={usuario}
                                onChange={(e) => {
                                    setUsuario(e.target.value);
                                    setError('');
                                }}
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="reg-correo">Correo</label>
                            <input
                                id="reg-correo"
                                type="email"
                                placeholder="correo@ejemplo.com"
                                value={correo}
                                onChange={(e) => {
                                    setCorreo(e.target.value);
                                    setError('');
                                }}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="reg-password">Contraseña</label>
                            <input
                                id="reg-password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setError('');
                                }}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="reg-confirmar">Repetir contraseña</label>
                            <input
                                id="reg-confirmar"
                                type="password"
                                placeholder="••••••••"
                                value={confirmarPassword}
                                onChange={(e) => {
                                    setConfirmarPassword(e.target.value);
                                    setError('');
                                }}
                            />
                        </div>

                        {error && <p className="login-error">{error}</p>}

                        <div className="login-actions">
                            <button
                                type="button"
                                className="btn-volver"
                                onClick={() => {
                                    limpiarCampos();
                                    setVista('inicio');
                                }}
                            >
                                ← Volver
                            </button>
                            <button
                                type="submit"
                                className="btn-submit-login"
                                disabled={enviando}
                            >
                                {enviando ? 'Creando...' : 'Crear cuenta'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default LoginModal;