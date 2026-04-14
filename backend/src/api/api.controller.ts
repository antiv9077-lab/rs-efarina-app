import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  UseInterceptors,
  Inject,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthGuard } from '@nestjs/passport';
import { CacheInterceptor, CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@UseGuards(AuthGuard('jwt'))
@UseInterceptors(CacheInterceptor)
@Controller('api')
export class ApiController {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  @Get('dashboard')
  async getDashboardStats() {
    try {
      const totalKaryawan = await this.prisma.karyawan.count();

      const penggajianRecords = await this.prisma.penggajian.findMany();
      let totalPenggajianVal = 0;
      penggajianRecords.forEach((p) => {
        const thp =
          p.gajiPokok +
          p.tunjanganJabatan +
          p.insentifMedis -
          (p.potonganBPJS + p.pajak);
        totalPenggajianVal += thp;
      });

      const totalCuti = await this.prisma.cuti.count({
        where: { status: 'Menunggu' },
      });
      const hadirHariIni = await this.prisma.presensi.count({
        where: { status: 'Hadir' },
      });
      const recentPresensi = await this.prisma.presensi.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      });

      return {
        totalKaryawan,
        totalPenggajianVal,
        totalCuti,
        hadirHariIni,
        recentPresensi,
      };
    } catch (e) {
      return {
        totalKaryawan: 0,
        totalPenggajianVal: 0,
        totalCuti: 0,
        hadirHariIni: 0,
        recentPresensi: [],
      };
    }
  }

  // --- Karyawan ---
  @Get('karyawan')
  async getKaryawan() {
    return this.prisma.karyawan.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @Post('karyawan')
  async createKaryawan(@Body() data: any) {
    const res = await this.prisma.karyawan.create({ data });
    await this.cacheManager.clear();
    return res;
  }

  @Put('karyawan/:id')
  async updateKaryawan(@Param('id') id: string, @Body() data: any) {
    const res = await this.prisma.karyawan.update({ where: { id }, data });
    await this.cacheManager.clear();
    return res;
  }

  @Delete('karyawan/:id')
  async deleteKaryawan(@Param('id') id: string) {
    const res = await this.prisma.karyawan.delete({ where: { id } });
    await this.cacheManager.clear();
    return res;
  }

  // --- Presensi ---
  @Get('presensi')
  async getPresensi() {
    return this.prisma.presensi.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @Post('presensi')
  async createPresensi(@Body() data: any) {
    const res = await this.prisma.presensi.create({ data });
    await this.cacheManager.clear();
    return res;
  }

  @Put('presensi/:id')
  async updatePresensi(@Param('id') id: string, @Body() data: any) {
    const res = await this.prisma.presensi.update({ where: { id }, data });
    await this.cacheManager.clear();
    return res;
  }

  @Delete('presensi/:id')
  async deletePresensi(@Param('id') id: string) {
    const res = await this.prisma.presensi.delete({ where: { id } });
    await this.cacheManager.clear();
    return res;
  }

  // --- Cuti ---
  @Get('cuti')
  async getCuti() {
    return this.prisma.cuti.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @Post('cuti')
  async createCuti(@Body() data: any) {
    const res = await this.prisma.cuti.create({ data });
    await this.cacheManager.clear();
    return res;
  }

  @Put('cuti/:id')
  async updateCuti(@Param('id') id: string, @Body() data: any) {
    const res = await this.prisma.cuti.update({ where: { id }, data });
    await this.cacheManager.clear();
    return res;
  }

  @Delete('cuti/:id')
  async deleteCuti(@Param('id') id: string) {
    const res = await this.prisma.cuti.delete({ where: { id } });
    await this.cacheManager.clear();
    return res;
  }

  // --- Penggajian ---
  @Get('penggajian')
  async getPenggajian() {
    return this.prisma.penggajian.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @Post('penggajian')
  async createPenggajian(@Body() data: any) {
    const res = await this.prisma.penggajian.create({ data });
    await this.cacheManager.clear();
    return res;
  }

  @Put('penggajian/:id')
  async updatePenggajian(@Param('id') id: string, @Body() data: any) {
    const res = await this.prisma.penggajian.update({ where: { id }, data });
    await this.cacheManager.clear();
    return res;
  }

  @Delete('penggajian/:id')
  async deletePenggajian(@Param('id') id: string) {
    const res = await this.prisma.penggajian.delete({ where: { id } });
    await this.cacheManager.clear();
    return res;
  }

  // --- Laporan ---
  @Get('laporan')
  async getLaporan() {
    return this.prisma.laporan.findMany({ orderBy: { createdAt: 'desc' } });
  }

  @Post('laporan')
  async createLaporan(@Body() data: any) {
    const res = await this.prisma.laporan.create({ data });
    await this.cacheManager.clear();
    return res;
  }

  @Delete('laporan/:id')
  async deleteLaporan(@Param('id') id: string) {
    const res = await this.prisma.laporan.delete({ where: { id } });
    await this.cacheManager.clear();
    return res;
  }

  @Get('laporan/pdf')
  async getLaporanPDF(@Query('type') type: string) {
    switch (type) {
      case 'Kehadiran':
        return await this.prisma.presensi.findMany({
          orderBy: { createdAt: 'desc' },
          take: 100,
        });
      case 'Keuangan':
        return await this.prisma.penggajian.findMany({
          orderBy: { createdAt: 'desc' },
        });
      case 'Administrasi':
        return await this.prisma.karyawan.findMany({
          orderBy: { createdAt: 'desc' },
        });
      case 'Evaluasi':
        return await this.prisma.cuti.findMany({
          orderBy: { createdAt: 'desc' },
        });
      default:
        return [];
    }
  }
}
