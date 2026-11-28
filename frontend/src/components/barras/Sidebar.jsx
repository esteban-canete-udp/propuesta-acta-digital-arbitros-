function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="sidebar-heading">Categorías</div>
            <details className="category-card">
                <summary>
                    <span>Europa</span>
                    <span className="arrow">▼</span>
                </summary>
                <div className="category-body">
                    <details className="sub-category">
                        <summary>
                            <span>España</span>
                            <span className="sub-arrow">▼</span>
                        </summary>
                        <div className="sub-body">
                            <a href="#" className="category-item">Real Madrid</a>
                            <a href="#" className="category-item">FC Barcelona</a>
                        </div>
                    </details>
                    <details className="sub-category">
                        <summary>
                            <span>Inglaterra</span>
                            <span className="sub-arrow">▼</span>
                        </summary>
                        <div className="sub-body">
                            <a href="#" className="category-item">Manchester City</a>
                            <a href="#" className="category-item">Manchester United</a>
                        </div>
                    </details>
                </div>
            </details>
            <details className="category-card">
                <summary>
                    <span>SudAmérica</span>
                    <span className="arrow">▼</span>
                </summary>
                <div className="category-body">
                    <details className="sub-category">
                        <summary>
                            <span>Argentina</span>
                            <span className="sub-arrow">▼</span>
                        </summary>
                        <div className="sub-body">
                            <a href="#" className="category-item">Boca Juniors</a>
                            <a href="#" className="category-item">River Plate</a>
                        </div>
                    </details>
                    <details className="sub-category">
                        <summary>
                            <span>Chile</span>
                            <span className="sub-arrow">▼</span>
                        </summary>
                        <div className="sub-body">
                            <a href="#" className="category-item">Colo-Colo</a>
                            <a href="#" className="category-item">Universidad de Chile</a>
                        </div>
                    </details>
                </div>
            </details>
            <details className="category-card">
                <summary>
                    <span>Selecciones</span>
                    <span className="arrow">▼</span>
                </summary>
                <div className="category-body">
                    <details className="sub-category">
                        <summary>
                            <span>Conmebol</span>
                            <span className="sub-arrow">▼</span>
                        </summary>
                        <div className="sub-body">
                            <a href="#" className="category-item">Argentina</a>
                            <a href="#" className="category-item">Chile</a>
                        </div>
                    </details>
                    <details className="sub-category">
                        <summary>
                            <span>UEFA</span>
                            <span className="sub-arrow">▼</span>
                        </summary>
                        <div className="sub-body">
                            <a href="#" className="category-item">España</a>
                            <a href="#" className="category-item">Francia</a>
                        </div>
                    </details>
                </div>
            </details>
        </aside>
    );
}

export default Sidebar;
