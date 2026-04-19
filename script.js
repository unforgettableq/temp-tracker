const campoCiudad = document.getElementById('campoCiudad');
const botonBuscar = document.getElementById('botonBuscar');
const tarjetaClima = document.getElementById('tarjetaClima');
const indicadorCarga = document.getElementById('indicadorCarga');
const mensajeError = document.getElementById('mensajeError');

const textoCondicion = document.getElementById('textoCondicion');
const imagenClima = document.getElementById('imagenClima');
const temperaturaActual = document.getElementById('temperaturaActual');
const nombreCiudad = document.getElementById('nombreCiudad');
const porcentajeHumedad = document.getElementById('porcentajeHumedad');
const velocidadViento = document.getElementById('velocidadViento');

botonBuscar.addEventListener('click', buscarClima);
campoCiudad.addEventListener('keypress', (evento) => {
    if (evento.key === 'Enter') {
        buscarClima();
    }
});

async function buscarClima() {
    const ciudad = campoCiudad.value.trim();
    
    if (!ciudad) {
        mostrarError('Por favor, escribe una ciudad');
        return;
    }

    mostrarCarga();

    try {
        const datosClima = await obtenerDatosClima(ciudad);
        
        actualizarTarjetaClima(datosClima);

        mostrarTarjetaClima();
        
    } catch (error) {
        mostrarError('No se encontró la ciudad. Intenta de nuevo.');
    }
}

async function obtenerDatosClima(ciudad) {
    // API Open-Meteo
    const respuesta = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${ciudad}&count=1&language=es&format=json`
    );
    
    const datos = await respuesta.json();
    
    if (!datos.results || datos.results.length === 0) {
        throw new Error('Ciudad no encontrada');
    }

    const ubicacion = datos.results[0];
    const { latitude, longitude, name } = ubicacion;

    // Obtener clima
    const respuestaClima = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&timezone=auto`
    );

    const datosClima = await respuestaClima.json();
    const actual = datosClima.current;

    return {
        ciudad: name,
        temperatura: actual.temperature_2m,
        condicion: obtenerCondicion(actual.weather_code),
        humedad: actual.relative_humidity_2m,
        viento: actual.wind_speed_10m.toFixed(1),
        icono: obtenerIcono(actual.weather_code)
    };
}

function obtenerCondicion(codigo) {
    const condiciones = {
        0: 'Despejado',
        1: 'Mayormente despejado',
        2: 'Parcialmente nublado',
        3: 'Nublado',
        45: 'Niebla',
        48: 'Niebla con hielo',
        51: 'Llovizna ligera',
        53: 'Llovizna moderada',
        55: 'Llovizna densa',
        61: 'Lluvia ligera',
        63: 'Lluvia moderada',
        65: 'Lluvia fuerte',
        71: 'Nieve ligera',
        73: 'Nieve moderada',
        75: 'Nieve fuerte',
        80: 'Aguaceros ligeros',
        81: 'Aguaceros moderados',
        82: 'Aguaceros fuertes',
        95: 'Tormenta',
        96: 'Tormenta con granizo'
    };
    
    return condiciones[codigo] || 'Desconocido';
}

function obtenerIcono(codigo) {
    const iconos = {
        0: 'sun-fill',                      // Despejado
        1: 'cloud-sun-fill',                // Mayormente despejado
        2: 'cloud-sun',                     // Parcialmente nublado
        3: 'cloud-fill',                    // Nublado
        45: 'cloud-haze',                   // Niebla
        48: 'cloud-haze',                   // Niebla con hielo
        51: 'cloud-drizzle',                // Llovizna ligera
        53: 'cloud-drizzle',                // Llovizna moderada
        55: 'cloud-drizzle',                // Llovizna densa
        61: 'cloud-rain',                   // Lluvia ligera
        63: 'cloud-rain-fill',              // Lluvia moderada
        65: 'cloud-rain-fill',              // Lluvia fuerte
        71: 'snow',                         // Nieve ligera
        73: 'snow',                         // Nieve moderada
        75: 'snow',                         // Nieve fuerte
        80: 'cloud-rain-heavy',             // Aguaceros ligeros
        81: 'cloud-rain-heavy',             // Aguaceros moderados
        82: 'cloud-rain-heavy',             // Aguaceros fuertes
        95: 'cloud-lightning-rain-fill',    // Tormenta
        96: 'cloud-lightning-rain-fill'     // Tormenta con granizo
    };
    
    return iconos[codigo] || 'thermometer-half';
}

function actualizarTarjetaClima(datos) {
    temperaturaActual.textContent = `${Math.round(datos.temperatura)}°C`;
    nombreCiudad.textContent = datos.ciudad;
    textoCondicion.textContent = datos.condicion;
    porcentajeHumedad.textContent = `${datos.humedad}%`;
    velocidadViento.textContent = `${datos.viento} km/h`;
    
    const nombreIcono = datos.icono;
    imagenClima.src = `/img/${nombreIcono}.svg`;
    imagenClima.alt = datos.condicion;
}

function mostrarCarga() {
    tarjetaClima.classList.add('oculta');
    mensajeError.classList.add('oculta');
    indicadorCarga.classList.remove('oculta');
}

function mostrarTarjetaClima() {
    indicadorCarga.classList.add('oculta');
    mensajeError.classList.add('oculta');
    tarjetaClima.classList.remove('oculta');
}

function mostrarError(mensaje) {
    document.getElementById('textoError').textContent = mensaje;
    indicadorCarga.classList.add('oculta');
    tarjetaClima.classList.add('oculta');
    mensajeError.classList.remove('oculta');
}