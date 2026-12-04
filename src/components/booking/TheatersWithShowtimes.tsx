// src/components/booking/TheatersWithShowtimes.jsx
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPinIcon, ChevronDownIcon, TicketIcon } from '@heroicons/react/24/outline';

import { GlassCard } from '../common';
import { useMovieShowtimes } from '../../hooks/useMovieShowtimes';
import { useBooking } from '../../hooks/useBooking';
import useAuth from '../../hooks/useAuth';
import { LoginModal } from '../auth/LoginModal.jsx';
import { RegisterModal } from '../auth/RegisterModal.jsx';
import LoadingSpinner from '../common/LoadingSpinner';
import ShowtimeButton from './ShowtimeButton';
import { usePricing } from '../../hooks/usePricing';
import ShowDatePicker from './ShowDatePicker';
import { formatCOP } from '../../utils/formatCOP';
import { longDay } from '../../utils/showDates';

const TheatersWithShowtimes = ({ theaters, movieId, movie, canPurchase: _canPurchase, onShowtimeSelect, ..._rest }: { theaters: any; movieId: any; movie: any; canPurchase?: any; onShowtimeSelect?: (theater: any, showtime: any) => void; [key: string]: any }) => {
  const navigate = useNavigate();
  const { startBooking } = useBooking();
  const { isAuthenticated } = useAuth();
  // El precio depende de la película y de la silla, no del formato: lo decide el backend.
  const { data: pricing } = usePricing(movieId);
  const ticketPrices = pricing?.ticket_prices;
  const { showtimes, dates, selectedDate, setSelectedDate, loading: showtimesLoading } = useMovieShowtimes(movieId);

  // If the theaters prop is empty, derive theater list from showtimes data
  const effectiveTheaters = useMemo(() => {
    if (theaters && theaters.length > 0) return theaters;
    return Object.entries(showtimes).map(([tid, data]: [string, any]) => ({
      id: Number(tid),
      name: data.theaterName || `Teatro ${tid}`,
      location: '',
      capacity: data.times?.[0]?.capacity ?? 100,
    }));
  }, [theaters, showtimes]);

  const [selectedTheater, setSelectedTheater] = useState(null);
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [expandedTheater, setExpandedTheater] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [pendingBooking, setPendingBooking] = useState<{ theater: any; showtime: any } | null>(null);

  // Cuando el usuario se autentica con un booking pendiente, continuar el flujo
  useEffect(() => {
    if (isAuthenticated && pendingBooking) {
      proceedToBooking(pendingBooking.theater, pendingBooking.showtime);
      setPendingBooking(null);
    }
  }, [isAuthenticated]);

  const proceedToBooking = (theater, showtime) => {
    if (onShowtimeSelect) {
      onShowtimeSelect(theater, showtime);
      return;
    }
    const selectedDate = showtime.date ?? null;
    startBooking(movie, theater, showtime, selectedDate);
    navigate(`/booking/${movieId}/${theater.id}/${showtime.id}`, {
      state: { movie, theater, showtime, selectedDate }
    });
  };

  const handleTheaterClick = (theater) => {
    const isExpanded = expandedTheater === theater.id;
    setExpandedTheater(isExpanded ? null : theater.id);
    if (!isExpanded) setSelectedTheater(theater);
  };

  const handleShowtimeSelect = (theater, showtime) => {
    setSelectedShowtime(showtime);
    setSelectedTheater(theater);

    if (!isAuthenticated) {
      setPendingBooking({ theater, showtime });
      setShowLoginModal(true);
      return;
    }

    proceedToBooking(theater, showtime);
  };

  if (!showtimesLoading && effectiveTheaters.length === 0) {
    return null;
  }

  return (
    <>
    <section className="py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-white mb-8 text-center">
          Teatros y Horarios Disponibles
        </h2>

        {showtimesLoading && effectiveTheaters.length === 0 && (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {dates.length > 0 && <ShowDatePicker dates={dates} selected={selectedDate} onSelect={setSelectedDate} />}

        <div className="max-w-4xl mx-auto space-y-6">
          {effectiveTheaters.map((theater) => {
            const theaterShowtimes = showtimes[theater.id];
            const isExpanded = expandedTheater === theater.id;
            const hasShowtimes = theaterShowtimes?.times?.length > 0;

            return (
              <GlassCard key={theater.id} className="overflow-hidden">
                <div
                  className="p-6 cursor-pointer hover:bg-white/5 transition-colors duration-200"
                  onClick={() => handleTheaterClick(theater)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-4">
                      <MapPinIcon className="w-8 h-8 text-blue-400 mt-1 flex-shrink-0" />
                      <div>
                        <h3 className="text-white font-semibold text-xl mb-1">
                          {theater.name || theaterShowtimes?.theaterName || `Teatro ${theater.id}`}
                        </h3>
                        <p className="text-white/70 text-sm mb-2">
                          {theater.location}
                        </p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-green-400">
                            Capacidad: {theater.capacity}
                          </span>
                          <span className="text-blue-400">
                            {theaterShowtimes?.times?.length || 0} horarios
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {showtimesLoading ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <>
                          <span className="text-white/60 text-sm">
                            {isExpanded ? 'Ocultar' : 'Ver'} horarios
                          </span>
                          <ChevronDownIcon className={`
                            w-5 h-5 text-white/60 transform transition-transform duration-200
                            ${isExpanded ? 'rotate-180' : ''}
                          `} />
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sección expandible de horarios */}
                <div className={`
                  transition-all duration-300 overflow-hidden
                  ${isExpanded ? 'max-h-[420px] opacity-100' : 'max-h-0 opacity-0'}
                `}>
                  <div className="px-6 pb-5 border-t border-white/10">
                    <div className="pt-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-white/90 text-sm font-semibold first-letter:uppercase">
                          {selectedDate && longDay(selectedDate)}
                        </h4>
                        {hasShowtimes && (
                          <span className="text-xs text-white/40">
                            {theaterShowtimes.times.filter(t => t.available).length} funciones disponibles
                          </span>
                        )}
                      </div>

                      {showtimesLoading ? (
                        <div className="flex items-center gap-3 py-6">
                          <LoadingSpinner size="sm" />
                          <p className="text-white/50 text-sm">Cargando horarios...</p>
                        </div>
                      ) : hasShowtimes ? (
                        <div
                          className="overflow-y-auto pr-1"
                          style={{ maxHeight: '280px', scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.15) transparent' }}
                        >
                          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                            {theaterShowtimes.times.map((showtime) => (
                              <ShowtimeButton
                                key={showtime.id}
                                showtime={showtime}
                                price={ticketPrices?.general}
                                onSelect={(st) => handleShowtimeSelect(theater, st)}
                                isSelected={
                                  selectedShowtime?.id === showtime.id &&
                                  selectedTheater?.id === theater.id
                                }
                              />
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2 py-8 text-center">
                          <TicketIcon className="w-10 h-10 text-white/20" />
                          <p className="text-white/50 text-sm">Sin funciones disponibles</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>

        {/* Información general */}
        <div className="max-w-2xl mx-auto mt-8">
          <GlassCard className="p-6 text-center">
            <h3 className="text-white font-semibold mb-2">
              Información sobre horarios
            </h3>
            <div className="text-sm text-white/70 space-y-1">
              <p>• Los horarios se actualizan en tiempo real</p>
              {ticketPrices && (
                <p>• El precio es el de una silla General; la Preferencial cuesta {formatCOP(ticketPrices.preferential)}</p>
              )}
              <p>• Selecciona un horario para continuar con tu reserva</p>
            </div>
          </GlassCard>
        </div>
      </div>
    </section>

      {/* Modales de autenticación para gate de horario */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSwitchToRegister={() => { setShowLoginModal(false); setShowRegisterModal(true); }}
      />
      <RegisterModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onSwitchToLogin={() => { setShowRegisterModal(false); setShowLoginModal(true); }}
      />
    </>
  );
};

export default TheatersWithShowtimes;