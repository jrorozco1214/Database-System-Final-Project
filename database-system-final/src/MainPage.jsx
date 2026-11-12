import './MainPage.css';

export default function MainPage({ onSelectLogin, onSelectCreateAccount }) {
    return (
        <div className="main-container">
            <div className="main-card">
                <h2>(C)Lock-In</h2>
                <p className="main-subtitle">Please select an option to continue</p>

                <div className="button-group">
                    <button 
                        type="button"
                        className="main-btn"
                        onClick={onSelectLogin}
                    >
                        Login
                    </button>
                    <button 
                        type="button"
                        className="main-btn"
                        onClick={onSelectCreateAccount}
                    >
                        Create Account
                    </button>
                </div>
            </div>
        </div>
    );
}