
import { Component, NgZone, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Capacitor } from '@capacitor/core';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonIcon,
  IonCard,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonBadge
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  locationOutline,
  alertCircleOutline,
  checkmarkCircleOutline,
  timeOutline,
  constructOutline,
  bulbOutline,
  trashOutline,
  waterOutline,
  warningOutline,
  chevronForwardOutline,
  documentTextOutline,
  addCircleOutline,
  closeCircleOutline,
  saveOutline,
  cameraOutline,
  locateOutline,
  cloudDownloadOutline,
  refreshOutline
} from 'ionicons/icons';

import {
  Camera,
  CameraResultType,
  CameraSource
} from '@capacitor/camera';

import { Geolocation } from '@capacitor/geolocation';

import {
  Filesystem,
  Directory,
  Encoding
} from '@capacitor/filesystem';

import {
  ReporteApiService,
  ReporteApi
} from '../services/reporte-api.service';

interface Reporte {
  id: number;
  titulo: string;
  categoria: string;
  descripcion: string;
  ubicacion: string;
  estado: string;
  fecha: string;
  foto?: string;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    CommonModule,
    DecimalPipe,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonIcon,
    IonCard,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonBadge
  ],
})
export class HomePage implements OnInit {

  private readonly ARCHIVO_REPORTES = 'georeporte_reportes.json';

  mostrarFormulario = false;
  mensajeExito = '';
  mensajeError = '';

  fotoUrl = '';
  obteniendoUbicacion = false;
  tomandoFotografia = false;

  // ESTADO DE LA CONEXION API REST
  reportesApi: ReporteApi[] = [];
  cargandoApi = false;
  mensajeApi = '';
  errorApi = '';

  nuevoReporte = {
    categoria: '',
    titulo: '',
    descripcion: '',
    ubicacion: ''
  };

  reportes: Reporte[] = [
    {
      id: 12,
      titulo: 'Bache en la calzada',
      categoria: 'Baches',
      descripcion: 'Deterioro de la calzada.',
      ubicacion: 'Avenida principal',
      estado: 'Pendiente',
      fecha: 'Hace 2 horas'
    },
    {
      id: 11,
      titulo: 'Luminaria apagada',
      categoria: 'Luminarias',
      descripcion: 'Luminaria sin funcionamiento.',
      ubicacion: 'Sector residencial',
      estado: 'Resuelto',
      fecha: 'Hace 1 día'
    },
    {
      id: 10,
      titulo: 'Microbasural',
      categoria: 'Basurales',
      descripcion: 'Acumulación de residuos.',
      ubicacion: 'Plaza del sector',
      estado: 'En revisión',
      fecha: 'Hace 2 días'
    }
  ];

  constructor(
    private ngZone: NgZone,
    private reporteApiService: ReporteApiService
  ) {

    addIcons({
      locationOutline,
      alertCircleOutline,
      checkmarkCircleOutline,
      timeOutline,
      constructOutline,
      bulbOutline,
      trashOutline,
      waterOutline,
      warningOutline,
      chevronForwardOutline,
      documentTextOutline,
      addCircleOutline,
      closeCircleOutline,
      saveOutline,
      cameraOutline,
      locateOutline,
      cloudDownloadOutline,
      refreshOutline
    });

  }

  async ngOnInit(): Promise<void> {
    await this.cargarReportes();
    this.consultarReportesApi();
  }

  get totalReportes(): number {
    return this.reportes.length;
  }

  get pendientes(): number {
    return this.reportes.filter(
      reporte => reporte.estado === 'Pendiente'
    ).length;
  }

  get enRevision(): number {
    return this.reportes.filter(
      reporte => reporte.estado === 'En revisión'
    ).length;
  }

  get resueltos(): number {
    return this.reportes.filter(
      reporte => reporte.estado === 'Resuelto'
    ).length;
  }

  // CONSULTA GET A LA API REST
  consultarReportesApi(): void {

    this.cargandoApi = true;
    this.mensajeApi = '';
    this.errorApi = '';

    this.reporteApiService.obtenerReportes().subscribe({

      next: (datos: ReporteApi[]) => {

        this.ngZone.run(() => {

          this.reportesApi = datos.slice(0, 5);

          this.mensajeApi =
            `Conexión exitosa. Se recibieron ${this.reportesApi.length} registros de la API.`;

          this.errorApi = '';
          this.cargandoApi = false;

        });

        console.log('Respuesta GET de la API REST:', datos);

      },

      error: (error) => {

        this.ngZone.run(() => {

          this.errorApi =
            'Sin conexión. No fue posible obtener información del servidor.';

          this.mensajeApi = '';
          this.cargandoApi = false;

          this.reportesApi = [];

        });

        console.error('Error al consultar la API REST:', error);

      }

    });

  }

  // RECUPERAR REPORTES GUARDADOS
  async cargarReportes(): Promise<void> {

    try {

      const resultado = await Filesystem.readFile({
        path: this.ARCHIVO_REPORTES,
        directory: Directory.Data,
        encoding: Encoding.UTF8
      });

      const reportesGuardados: Reporte[] =
        JSON.parse(resultado.data as string);

      if (!Array.isArray(reportesGuardados)) {
        throw new Error('El archivo de reportes no contiene una lista válida.');
      }

      this.reportes = reportesGuardados;

      console.log(
        'Reportes recuperados correctamente:',
        this.reportes.length
      );

    } catch (error) {

      console.error('Error al recuperar reportes:', error);

      const detalle = String(
        (error as Error)?.message ?? error
      ).toLowerCase();

      const archivoNoExiste =
        detalle.includes('does not exist') ||
        detalle.includes('not found') ||
        detalle.includes('no such file');

      if (archivoNoExiste) {

        try {
          await this.guardarReportes();
          console.log('Archivo inicial de reportes creado.');
        } catch (errorGuardado) {
          console.error('No se pudo crear el archivo inicial:', errorGuardado);
          this.mensajeError =
            'No fue posible crear el almacenamiento de reportes.';
        }

      } else {

        this.mensajeError =
          'No fue posible recuperar los reportes guardados.';

      }

    }

  }

  // GUARDAR REPORTES EN EL DISPOSITIVO
  async guardarReportes(): Promise<void> {

    const contenido = JSON.stringify(this.reportes);

    await Filesystem.writeFile({
      path: this.ARCHIVO_REPORTES,
      data: contenido,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
      recursive: true
    });

    const verificacion = await Filesystem.readFile({
      path: this.ARCHIVO_REPORTES,
      directory: Directory.Data,
      encoding: Encoding.UTF8
    });

    const reportesVerificados: Reporte[] =
      JSON.parse(verificacion.data as string);

    if (
      !Array.isArray(reportesVerificados) ||
      reportesVerificados.length !== this.reportes.length
    ) {
      throw new Error('No se pudo verificar el guardado de los reportes.');
    }

    console.log(
      'Reportes guardados y verificados:',
      reportesVerificados.length
    );

  }

  // CONVERTIR RUTA LOCAL DE FOTOGRAFIA
  convertirRutaFoto(ruta?: string): string {

    if (!ruta) {
      return '';
    }

    if (
      ruta.startsWith('data:') ||
      ruta.startsWith('http://') ||
      ruta.startsWith('https://') ||
      ruta.startsWith('blob:')
    ) {
      return ruta;
    }

    return Capacitor.convertFileSrc(ruta);

  }

  abrirFormulario(): void {

    this.mensajeExito = '';
    this.mensajeError = '';
    this.mostrarFormulario = true;

  }

  cancelarFormulario(): void {

    this.mostrarFormulario = false;
    this.limpiarFormulario();

  }

  // TOMAR FOTOGRAFIA
  async tomarFotografia(): Promise<void> {

    this.mensajeError = '';
    this.tomandoFotografia = true;

    try {

      const fotografia = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });

      this.ngZone.run(() => {

        this.fotoUrl = fotografia.dataUrl ?? '';

        if (!this.fotoUrl) {
          this.mensajeError =
            'No se pudo obtener la vista previa de la fotografía.';
        }

        this.tomandoFotografia = false;

      });

    } catch (error) {

      this.ngZone.run(() => {

        this.mensajeError =
          'No se tomó ninguna fotografía. Puedes intentarlo nuevamente.';

        this.tomandoFotografia = false;

      });

      console.error('Error al tomar fotografía:', error);

    }

  }

  // GUARDAR FOTOGRAFIA LOCAL
  async guardarFotografiaLocal(): Promise<string | undefined> {

    if (!this.fotoUrl) {
      return undefined;
    }

    const nombreArchivo =
      `reporte_${Date.now()}.jpg`;

    const imagenBase64 =
      this.fotoUrl.split(',')[1];

    if (!imagenBase64) {
      throw new Error('La fotografía no tiene un formato válido.');
    }

    const resultado = await Filesystem.writeFile({
      path: `fotografias/${nombreArchivo}`,
      data: imagenBase64,
      directory: Directory.Data,
      recursive: true
    });

    return resultado.uri;

  }

  // OBTENER UBICACION GPS
  async obtenerUbicacion(): Promise<void> {

    this.mensajeError = '';
    this.obteniendoUbicacion = true;

    try {

      const posicion = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      });

      this.ngZone.run(() => {

        const latitud =
          posicion.coords.latitude.toFixed(6);

        const longitud =
          posicion.coords.longitude.toFixed(6);

        this.nuevoReporte.ubicacion =
          `Latitud: ${latitud}, Longitud: ${longitud}`;

        this.obteniendoUbicacion = false;

      });

    } catch (error) {

      this.ngZone.run(() => {

        this.mensajeError =
          'No fue posible obtener la ubicación. Verifica que el GPS esté activado y concede el permiso.';

        this.obteniendoUbicacion = false;

      });

      console.error('Error al obtener ubicación:', error);

    }

  }

  // REGISTRAR NUEVA INCIDENCIA
  async registrarReporte(): Promise<void> {

    if (
      !this.nuevoReporte.categoria ||
      !this.nuevoReporte.titulo.trim() ||
      !this.nuevoReporte.descripcion.trim() ||
      !this.nuevoReporte.ubicacion.trim()
    ) {
      return;
    }

    const reportesAnteriores = [...this.reportes];

    try {

      let fotoLocal: string | undefined;

      if (this.fotoUrl) {
        fotoLocal = await this.guardarFotografiaLocal();
      }

      const siguienteId = Math.max(
        ...this.reportes.map(reporte => reporte.id),
        0
      ) + 1;

      const reporte: Reporte = {
        id: siguienteId,
        titulo: this.nuevoReporte.titulo.trim(),
        categoria: this.nuevoReporte.categoria,
        descripcion: this.nuevoReporte.descripcion.trim(),
        ubicacion: this.nuevoReporte.ubicacion.trim(),
        estado: 'Pendiente',
        fecha: new Date().toLocaleString('es-CL'),
        foto: fotoLocal
      };

      this.reportes.unshift(reporte);

      await this.guardarReportes();

      this.ngZone.run(() => {

        this.mensajeExito =
          '¡Tu incidencia fue registrada y guardada correctamente!';

        this.mensajeError = '';
        this.mostrarFormulario = false;

        this.limpiarFormulario();

      });

    } catch (error) {

      this.reportes = reportesAnteriores;

      console.error('Error al registrar reporte:', error);

      this.mensajeError =
        'No fue posible guardar la incidencia. Revisa el almacenamiento e inténtalo nuevamente.';

    }

  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {

    this.nuevoReporte = {
      categoria: '',
      titulo: '',
      descripcion: '',
      ubicacion: ''
    };

    this.fotoUrl = '';
    this.mensajeError = '';

  }

}
