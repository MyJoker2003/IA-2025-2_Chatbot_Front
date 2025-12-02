import React from 'react';
import { MessageSquare } from 'lucide-react';
import '../styles/Header.css';

const Header = () => {
    return (
        <header className="app-header">
            <div className="header-logo">
                <MessageSquare className="header-logo-icon" size={24} />
                <span>Locutor</span>
            </div>
        </header>
    );
};

export default Header;
