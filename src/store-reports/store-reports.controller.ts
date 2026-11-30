import { Controller, Get, Param, Res } from '@nestjs/common';
import { StoreReportsService } from './store-reports.service';
import { Response } from 'express';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('Store reports')
@ApiProduces('application/pdf')
@Controller('store-reports')
export class StoreReportsController {
  constructor(private readonly storeReportsService: StoreReportsService) {}

  @ApiOperation({
    summary: 'Factura de una orden (master-detail)',
    description:
      'Recibo de una orden: datos del cliente, tabla con el detalle (producto, cantidad, precio, total), subtotal y total con 15% de recargo, QR y logo. Lee orders + customers + order_details + products.',
  })
  @ApiParam({ name: 'orderId', example: 10248, description: 'ID de la orden (10248 a 11077)' })
  @ApiOkResponse({ description: 'PDF generado' })
  @ApiNotFoundResponse({ description: 'La orden no existe' })
  @Get('orders/:orderId')
  async getOrderReport(
    @Res() response: Response,
    @Param('orderId') orderId: string,
  ) {
    const pdfDoc = await this.storeReportsService.getOrderByIdReport(+orderId);

    response.setHeader('Content-Type', 'application/pdf');
    pdfDoc.info.Title = 'Order-Report';
    pdfDoc.pipe(response);
    pdfDoc.end();
  }

  @ApiOperation({
    summary: 'SVG y gráficos de ejemplo',
    description:
      'PDF con un SVG local (logo Ford) y gráficos de barras y dona. Los gráficos se generan con quickchart.io, por lo que requiere conexión a internet.',
  })
  @ApiOkResponse({ description: 'PDF generado' })
  @Get('svgs-charts')
  async getSvgChart(@Res() response: Response) {
    const pdfDoc = await this.storeReportsService.getSvgChart();

    response.setHeader('Content-Type', 'application/pdf');
    pdfDoc.info.Title = 'Svg-Chart-Report';
    pdfDoc.pipe(response);
    pdfDoc.end();
  }

  @ApiOperation({
    summary: 'Estadísticas de clientes',
    description:
      'Dona + tabla con los 10 países con más clientes (agrupados desde customers), y gráficos de línea y barras de ejemplo. Los gráficos se generan con quickchart.io, por lo que requiere conexión a internet.',
  })
  @ApiOkResponse({ description: 'PDF generado' })
  @Get('statistics')
  async statistics(@Res() response: Response) {
    const pdfDoc = await this.storeReportsService.getStatistics();

    response.setHeader('Content-Type', 'application/pdf');
    pdfDoc.info.Title = 'Statistics-Report';
    pdfDoc.pipe(response);
    pdfDoc.end();
  }
}
