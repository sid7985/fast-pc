import React, { useState } from 'react';
import { Minus, X, Maximize2, MoveDiagonal } from 'lucide-react';

const TitleBar = () => {
    const [isHovered, setIsHovered] = useState(false);

    const handleMinimize = () => {
        window.ipcRenderer.send('window-minimize');
    };

    const handleMaximize = () => {
        window.ipcRenderer.send('window-maximize');
    };

    const handleClose = () => {
        window.ipcRenderer.send('window-close');
    };

    return (
        <div
            className="h-10 bg-[#F3F4F6] flex items-center justify-between border-b border-gray-300 select-none px-4"
            style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
        >
            {/* Title / Drag Area */}
            <div className="flex-1 flex items-center h-full">
                {/* Title text can go here, visible or hidden */}
                <span className="text-xs font-semibold text-gray-500 tracking-wide pointer-events-none">FastFare</span>
            </div>

            {/* Window Controls - Mac Style (Right Aligned) */}
            <div
                className="flex items-center gap-2 h-full pl-4"
                style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Minimize (Yellow) */}
                <button
                    onClick={handleMinimize}
                    className="w-3 h-3 rounded-full bg-[#FFBD44] hover:bg-[#FFD56B] flex items-center justify-center text-black/60 transition-all focus:outline-none shadow-sm active:opacity-80 border border-black/5"
                    title="Minimize"
                >
                    <Minus size={8} strokeWidth={3} className={`transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />
                </button>

                {/* Maximize (Green) */}
                <button
                    onClick={handleMaximize}
                    className="w-3 h-3 rounded-full bg-[#00CA4E] hover:bg-[#2DE175] flex items-center justify-center text-black/60 transition-all focus:outline-none shadow-sm active:opacity-80 border border-black/5"
                    title="Maximize"
                >
                    <MoveDiagonal size={8} strokeWidth={3} className={`transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />
                </button>

                {/* Close (Red) */}
                <button
                    onClick={handleClose}
                    className="w-3 h-3 rounded-full bg-[#FF605C] hover:bg-[#FF8683] flex items-center justify-center text-black/60 transition-all focus:outline-none shadow-sm active:opacity-80 border border-black/5"
                    title="Close"
                >
                    <X size={8} strokeWidth={3} className={`transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />
                </button>
            </div>
        </div>
    );
};

export default TitleBar;
