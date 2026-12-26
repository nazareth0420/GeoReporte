
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ReporteApi {
  userId?: number;
  id?: number;
  title: string;
  body: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReporteApiService {

  private readonly API_URL = 'https://jsonplaceholder.typicode.com/posts';

  constructor(private http: HttpClient) {}

  // Consultar reportes de prueba
  obtenerReportes(): Observable<ReporteApi[]> {
    return this.http.get<ReporteApi[]>(this.API_URL);
  }

  // Consultar un reporte por ID
  obtenerReporte(id: number): Observable<ReporteApi> {
    return this.http.get<ReporteApi>(`${this.API_URL}/${id}`);
  }

  // Enviar un nuevo reporte
  crearReporte(reporte: ReporteApi): Observable<ReporteApi> {
    return this.http.post<ReporteApi>(this.API_URL, reporte);
  }

  // Actualizar un reporte
  actualizarReporte(
    id: number,
    reporte: ReporteApi
  ): Observable<ReporteApi> {
    return this.http.put<ReporteApi>(
      `${this.API_URL}/${id}`,
      reporte
    );
  }

  // Eliminar un reporte
  eliminarReporte(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }

}
