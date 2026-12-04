// src/hooks/useMovieShowtimes.js
import { useState, useEffect, useMemo } from 'react';
import bookingService from '../services/bookingService';
import { isoDay } from '../utils/showDates';

// Días que se pueden comprar, contando hoy.
const DAYS_ON_SALE = 7;

/** Funciones de una película por fecha. showtimes son las de selectedDate, agrupadas por cine. */
export const useMovieShowtimes = (movieId) => {
  const [backendShowtimes, setBackendShowtimes] = useState([]);
  const [chosenDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!movieId) return;
    // Si se cambia de película antes de que responda, esa respuesta ya no sirve.
    let current = true;

    const fetchShowtimes = async () => {
      setLoading(true);
      setError(null);
      const response = await bookingService.getShowtimes(movieId, isoDay(), isoDay(DAYS_ON_SALE - 1));
      if (!current) return;
      setBackendShowtimes(response.success && Array.isArray(response.data) ? response.data : []);
      setError(response.success ? null : response.message);
      setLoading(false);
    };

    fetchShowtimes();
    return () => { current = false; };
  }, [movieId]);

  const dates: string[] = useMemo(
    () => [...new Set(backendShowtimes.map(st => st.show_date))].sort(),
    [backendShowtimes]
  );
  // Sin elegir, la primera fecha con funciones: si hoy ya no quedan, mañana.
  const selectedDate = dates.includes(chosenDate) ? chosenDate : dates[0] ?? null;

  const showtimes = useMemo(
    () => transformBackendShowtimes(backendShowtimes.filter(st => st.show_date === selectedDate)),
    [backendShowtimes, selectedDate]
  );

  // Busca en todas las fechas: la función puede no ser de la que se está viendo.
  const getShowtimeById = (theaterId, showtimeId) =>
    transformBackendShowtimes(backendShowtimes)[theaterId]?.times.find(time => time.id === parseInt(showtimeId)) ?? null;

  const getAvailableShowtimes = (theaterId) => {
    const theaterShowtimes = showtimes[theaterId];
    if (!theaterShowtimes) return [];

    return theaterShowtimes.times.filter(time => time.available);
  };

  const getTotalAvailableSeats = (theaterId) => {
    const availableShowtimes = getAvailableShowtimes(theaterId);
    return availableShowtimes.reduce((total, showtime) => {
      return total + showtime.availableSeats;
    }, 0);
  };

  return {
    showtimes,
    dates,
    selectedDate,
    setSelectedDate,
    loading,
    error,
    getShowtimeById,
    getAvailableShowtimes,
    getTotalAvailableSeats
  };
};

// Función para transformar datos del backend al formato del frontend.
// Agrupa por theater_id (campo real del backend) para que TheatersWithShowtimes
// pueda hacer showtimes[theater.id] correctamente.
const transformBackendShowtimes = (backendData) => {
  const transformed = {};

  if (!backendData || !Array.isArray(backendData)) return transformed;

  backendData.forEach(showtime => {
    const tid = showtime.theater_id;
    if (!tid) return;

    if (!transformed[tid]) {
      transformed[tid] = {
        date: showtime.show_date,
        theaterName: showtime.theater_name,
        times: [],
      };
    }

    transformed[tid].times.push({
      id: showtime.id,
      time: showtime.show_time,
      format: formatDisplayName(showtime.format),
      available: showtime.available_tickets > 0,
      price: calculatePrice(showtime.format),
      availableSeats: showtime.available_tickets,
      capacity: showtime.capacity,
      date: showtime.show_date,
      hall_number: showtime.hall_number ?? null,
    });
  });

  return transformed;
};

// Función para convertir formato del backend a display.
// El catálogo puede enviar snake_case (2d_dubbed) o SCREAMING_SNAKE_CASE
// (TWO_D_DUBBED). Normalizamos antes de comparar.
const formatDisplayName = (backendFormat) => {
  if (!backendFormat) return '2D Doblada';
  const key = backendFormat.toLowerCase().replace(/_/g, '');
  const formatMap = {
    '2ddubbed':      '2D Doblada',
    '2dsubtitled':   '2D Subtitulada',
    'twoddubbed':    '2D Doblada',
    'twodsubtitled': '2D Subtitulada',
    'twod':          '2D Doblada',
    '3ddubbed':      '3D Doblada',
    '3dsubtitled':   '3D Subtitulada',
    'threedddubbed': '3D Doblada',
    'threedsubtitled':'3D Subtitulada',
    'imax':          'IMAX',
    'imaxdubbed':    'IMAX Doblada',
    'imaxsubtitled': 'IMAX Subtitulada',
  };
  return formatMap[key] || backendFormat;
};

// Función para calcular precios según formato
const calculatePrice = (format) => {
  if (!format) return 18000;
  const key = format.toLowerCase().replace(/_/g, '');
  const priceMap = {
    '2ddubbed':      18000,
    '2dsubtitled':   18000,
    'twoddubbed':    18000,
    'twodsubtitled': 18000,
    'twod':          18000,
    '3ddubbed':      22000,
    '3dsubtitled':   22000,
    'threedddubbed': 22000,
    'threedsubtitled':22000,
    'imax':          28000,
    'imaxdubbed':    28000,
    'imaxsubtitled': 28000,
  };
  return priceMap[key] || 18000;
};

