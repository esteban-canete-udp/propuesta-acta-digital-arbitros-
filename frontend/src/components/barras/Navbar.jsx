function Navbar({ abrirModal }) {
    return (
        <header className="navbar">
            <a href="#" className="brand">FUTB✪LERO<span></span></a>
            <button className="btn-login" id="openModalBtn" type="button" onClick={abrirModal}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
                INGRESAR
            </button>
        </header>
    );
}

export default Navbar;
