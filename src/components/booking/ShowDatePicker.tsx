import { dayAndMonth, longDay, shortDay } from '../../utils/showDates';

interface Props {
  dates: string[];
  selected: string | null;
  onSelect: (date: string) => void;
}

// Días con funciones a la venta, como las pestañas de un tablero de salidas.
const ShowDatePicker = ({ dates, selected, onSelect }: Props) => (
  <div role="group" aria-label="Fecha de la función" className="mb-5 flex max-w-5xl gap-2 overflow-x-auto pb-1">
    {dates.map(date => {
      const active = date === selected;
      return (
        <button
          key={date}
          type="button"
          aria-pressed={active}
          aria-label={longDay(date)}
          onClick={() => onSelect(date)}
          className={`flex min-h-[56px] min-w-[84px] shrink-0 flex-col items-center justify-center rounded-[3px] border px-3 ${
            active
              ? 'border-board-amber bg-board-amber text-board-onamber'
              : 'border-board-line bg-board-panel text-board-ink hover:bg-board-panel2'
          }`}
        >
          <span className="font-board text-xl font-bold uppercase leading-tight tracking-wide">{shortDay(date)}</span>
          <span className={`font-data text-xs ${active ? '' : 'text-board-mute'}`}>{dayAndMonth(date)}</span>
        </button>
      );
    })}
  </div>
);

export default ShowDatePicker;
