import { Controller, Get, Res } from '@nestjs/common';
import { ExtraReportsService } from './extra-reports.service';
import { Response } from 'express';
import {
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Extra reports')
@ApiProduces('application/pdf')
@Controller('extra-reports')
export class ExtraReportsController {
  constructor(private readonly extraReportsService: ExtraReportsService) {}

  @ApiOperation({
    summary: 'HTML a PDF',
    description:
      'Convierte la plantilla src/reports/html/basic-03.html (con variables {{ client }} y {{ title }}) a contenido pdfmake usando html-to-pdfmake + jsdom.',
  })
  @ApiOkResponse({ description: 'PDF generado' })
  @Get('html-report')
  async getHtmlReport(@Res() response: Response) {
    const pdfDoc = this.extraReportsService.getHtmlReport();

    response.setHeader('Content-Type', 'application/pdf');
    pdfDoc.info.Title = 'html-report';
    pdfDoc.pipe(response);
    pdfDoc.end();
  }

  @ApiOperation({
    summary: 'Formulario de factura (layout complejo)',
    description:
      'Plantilla de factura con logo, cuadro de número/fecha, línea horizontal y tabla de datos del cliente con celdas combinadas y colores. Datos fijos, sin base de datos.',
  })
  @ApiOkResponse({ description: 'PDF generado' })
  @Get('community-report')
  async getCommunityReport(@Res() response: Response) {
    const pdfDoc = this.extraReportsService.getCommunity();

    response.setHeader('Content-Type', 'application/pdf');
    pdfDoc.info.Title = 'Billing-Report';
    pdfDoc.pipe(response);
    pdfDoc.end();
  }

  @ApiOperation({
    summary: 'Página de tamaño personalizado',
    description:
      'PDF de 150x300 pt (tipo ticket) con un código QR y un texto centrado.',
  })
  @ApiOkResponse({ description: 'PDF generado' })
  @Get('custom-size')
  async getCustomSize(@Res() response: Response) {
    const pdfDoc = this.extraReportsService.getCustomSize();

    response.setHeader('Content-Type', 'application/pdf');
    pdfDoc.info.Title = 'Custom-Size';
    pdfDoc.pipe(response);
    pdfDoc.end();
  }
}
