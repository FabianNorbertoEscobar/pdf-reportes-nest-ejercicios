import { Controller, Get, Param, Res } from '@nestjs/common';
import { BasicReportsService } from './basic-reports.service';
import { Response } from 'express';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Basic reports')
@ApiProduces('application/pdf')
@Controller('basic-reports')
export class BasicReportsController {
  constructor(private readonly basicReportsService: BasicReportsService) {}

  @ApiOperation({
    summary: 'Hola mundo',
    description: 'PDF mínimo con un saludo de texto plano. Sin base de datos.',
  })
  @ApiOkResponse({ description: 'PDF generado' })
  @Get()
  async hello(@Res() response: Response) {
    const pdfDoc = this.basicReportsService.hello();

    response.setHeader('Content-Type', 'application/pdf');
    pdfDoc.info.Title = 'Hola-Mundo';
    pdfDoc.pipe(response);
    pdfDoc.end();
  }

  @ApiOperation({
    summary: 'Constancia de empleo (estática)',
    description:
      'Carta de constancia de empleo con datos fijos, encabezado con logo y fecha. Sin base de datos.',
  })
  @ApiOkResponse({ description: 'PDF generado' })
  @Get('employment-letter')
  async employmentLetter(@Res() response: Response) {
    const pdfDoc = this.basicReportsService.employmentLetter();

    response.setHeader('Content-Type', 'application/pdf');
    pdfDoc.info.Title = 'Employment-Letter';
    pdfDoc.pipe(response);
    pdfDoc.end();
  }

  @ApiOperation({
    summary: 'Constancia de empleo de un empleado',
    description:
      'Carta de constancia de empleo con los datos (nombre, cargo, fecha de ingreso, horas y horario) del empleado leído de la tabla employees.',
  })
  @ApiParam({ name: 'employeeId', example: 1, description: 'ID del empleado (1 a 20)' })
  @ApiOkResponse({ description: 'PDF generado' })
  @ApiNotFoundResponse({ description: 'El empleado no existe' })
  @Get('employment-letter/:employeeId')
  async employmentLetterById(
    @Res() response: Response,
    @Param('employeeId') employeeId: string,
  ) {
    const pdfDoc =
      await this.basicReportsService.employmentLetterById(+employeeId);

    response.setHeader('Content-Type', 'application/pdf');
    pdfDoc.info.Title = 'Employment-Letter';
    pdfDoc.pipe(response);
    pdfDoc.end();
  }

  @ApiOperation({
    summary: 'Listado de países',
    description:
      'Tabla apaisada (landscape) con los países que tienen local_name: ID, ISO2, ISO3, nombre, continente y nombre local, más totales. Encabezado y pie de página; la tabla se parte en varias páginas repitiendo el header.',
  })
  @ApiOkResponse({ description: 'PDF generado' })
  @Get('countries')
  async getCountriesReport(@Res() response: Response) {
    const pdfDoc = await this.basicReportsService.getCountries();

    response.setHeader('Content-Type', 'application/pdf');
    pdfDoc.info.Title = 'Countries-Report';
    pdfDoc.pipe(response);
    pdfDoc.end();
  }
}
