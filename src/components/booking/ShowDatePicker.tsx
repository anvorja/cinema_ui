import { dayAndMonth, longDay, shortDay } from '../../utils/showDates';

interface Props {
  dates: string[];
  selected: string | null;
  onSelect: (date: string) => void;
}

// Días con funciones a la venta.
const ShowDatePicker = ({ dates, selected, onSelect }: Props) => (
  <div role="group" aria-label="Fecha de la función" className="mx-auto mb-8 flex w-fit max-w-full gap-2 overflow-x-auto p-1">
    {dates.map(date => {
      const active = date === selected;
      return (
        <button
          key={date}
          type="button"
          aria-pressed={active}
          aria-label={longDay(date)}
          onClick={() => onSelect(date)}
          className={`flex min-h-[56px] min-w-[80px] shrink-0 flex-col items-center justify-center rounded-xl border px-3 backdrop-blur-sm transition-colors duration-150 ${
            active
              ? 'border-blue-400 bg-blue-500/30 text-white ring-1 ring-blue-400/50'
              : 'border-white/15 bg-white/5 text-white/80 hover:border-white/30 hover:bg-white/10'
          }`}
        >
          <span className="font-semibold capitalize leading-tight">{shortDay(date)}</span>
          <span className={`text-xs ${active ? 'text-white/90' : 'text-white/60'}`}>{dayAndMonth(date)}</span>
        </button>
      );
    })}
  </div>
);

export default ShowDatePicker;
