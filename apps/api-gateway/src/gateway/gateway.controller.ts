import { All, Controller, Req, Res, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import axios, { AxiosError } from 'axios';
import { Public } from 'src/common/decorators/auth/public.decorator';
import { JwtGuard } from 'src/common/guards/jwt.guard';

@Controller()
@UseGuards(ThrottlerGuard)
export class GatewayController {
  @All('api/auth/register')
  @Public()
  proxyRegister(@Req() req: Request, @Res() res: Response) {
    return this.proxy(req, res, process.env.AUTH_SERVICE_URL!);
  }

  @All('api/auth/login')
  @Public()
  proxyLogin(@Req() req: Request, @Res() res: Response) {
    return this.proxy(req, res, process.env.AUTH_SERVICE_URL!);
  }

  @All('api/auth/:path(*)')
  @UseGuards(JwtGuard)
  proxyAuth(@Req() req: Request, @Res() res: Response) {
    return this.proxy(req, res, process.env.AUTH_SERVICE_URL!);
  }

  @All('api/profile/:path(*)')
  @UseGuards(JwtGuard)
  proxyProfile(@Req() req: Request, @Res() res: Response) {
    return this.proxy(req, res, process.env.PROFILE_SERVICE_URL!);
  }

  private async proxy(req: Request, res: Response, serviceUrl: string) {
    try {
      const url = new URL(req.originalUrl, serviceUrl).toString();

      const response = await axios({
        method: req.method,
        url,
        data: req.body as unknown,
        headers: {
          ...req.headers,
          host: undefined,
        },
      });

      res.status(response.status).json(response.data);
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;

      const status = axiosError.response?.status ?? 500;
      const data = axiosError.response?.data ?? { message: 'Gateway error' };
      res.status(status).json(data);
    }
  }
}
