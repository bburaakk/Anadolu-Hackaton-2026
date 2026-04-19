/**
 * Header Component for the Sivas Smart Stop application.
 * * This component renders the main top navigation/status bar of the dashboard.
 * It displays the application branding, the current formatted simulation time,
 * and the current weather conditions.
 * * @param {Object} props - The component props.
 * @param {Function} props.onTestPanelToggle - Callback function to toggle the visibility of a test/debug panel.
 * @param {Date} props.simTime - A Date object representing the current time in the simulation.
 * @returns {JSX.Element} The rendered header section.
 */
export default function Header({ onTestPanelToggle, simTime }) {
  const formatTime = (date) => {
    if (!date) return "--:--";
    // Formats the time to a 24-hour HH:mm string
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
      <header className="w-full h-24 bg-primary-blue border-b-4 border-accent-gold flex justify-between items-center px-12 z-50 shrink-0">
        <div className="flex items-center gap-6">
          <div className="bg-accent-gold p-3 rounded-2xl">
            <span className="material-symbols-outlined text-primary-blue text-4xl font-bold">directions_bus</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-soft-white uppercase">SİVAS SMART STOP</h1>
            <p className="text-accent-gold font-medium tracking-wide">Urban Transit Guide</p>
          </div>
        </div>
        <div className="flex items-center gap-10">

          <div className="text-right">
            <span className="block text-4xl font-bold text-soft-white">{formatTime(simTime)}</span>
            <span className="text-sm font-semibold text-accent-gold/80 uppercase">SIMULATION TIME</span>
          </div>
          <div className="h-12 w-[2px] bg-white/10"></div>
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-accent-gold text-4xl">partly_cloudy_day</span>
            <span className="text-2xl font-bold">18°C</span>
          </div>
        </div>
      </header>
  );
}