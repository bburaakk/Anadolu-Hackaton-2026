/**
 * LineSelector Component
 * * This component renders a horizontally scrollable navigation bar that allows
 * users to select a specific public transit line from a list of available lines.
 * It visually highlights the currently active/selected transit line.
 * * @param {Object} props - The component props.
 * @param {Array<{id: string|number, name: string}>} props.lines - An array of objects representing the transit lines. Each object must have an 'id' and a 'name'.
 * @param {string|number} props.selectedLineId - The unique identifier of the currently selected transit line.
 * @param {Function} props.onLineSelect - Callback function triggered when a line button is clicked. It passes the selected line's ID as an argument.
 * @returns {JSX.Element} The rendered line selection navigation bar.
 */
export default function LineSelector({ lines, selectedLineId, onLineSelect }) {
    return (
        <nav className="w-full mt-4 px-12 z-40 shrink-0 flex justify-center">
            <div className="bg-primary-blue/80 p-2 rounded-full border border-white/10 backdrop-blur-md kiosk-shadow flex flex-nowrap gap-4 overflow-x-auto no-scrollbar">
                {lines.map((line) => (
                    <button
                        key={line.id}
                        onClick={() => onLineSelect(line.id)}
                        className={`px-6 py-2 rounded-full font-bold transition-all flex-shrink-0 ${
                            selectedLineId === line.id
                                ? "bg-brand-orange text-primary-blue font-extrabold shadow-lg"
                                : "bg-secondary-blue text-soft-white/60 hover:text-soft-white"
                        }`}
                    >
                        {line.name}
                    </button>
                ))}
            </div>
        </nav>
    );
}