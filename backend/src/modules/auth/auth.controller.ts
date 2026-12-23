import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
  Get,
  Patch,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService, AuthResponse } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { AcceptInvitationDto } from './dto/accept-invitation.dto';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { Public } from '../../common/decorators/public.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User, UserRole } from '../users/entities/user.entity';
import type { Request } from 'express';
import type { EligibleLeader, LeaderAccess } from './auth.service';
import { SetLeaderAccessDto } from './dto/set-leader-access.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('invitations/eligible-leaders')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List leaders eligible for an account invitation' })
  async findEligibleLeaders(): Promise<EligibleLeader[]> {
    return this.authService.findEligibleLeaders();
  }

  @Get('invitations/leaders')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List current leaders and their account access' })
  async findLeadershipAccess(): Promise<LeaderAccess[]> {
    return this.authService.findLeadershipAccess();
  }

  @Post('invitations')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Invite a church leader to create an admin account',
  })
  @ApiResponse({ status: 201, description: 'Invitation email sent' })
  async createInvitation(
    @Body() dto: CreateInvitationDto,
    @CurrentUser('id') invitedBy: string,
  ): Promise<{ email: string; expiresAt: Date }> {
    return this.authService.createInvitation(dto, invitedBy);
  }

  @Patch('invitations/:personId/access')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Enable or revoke a leader account' })
  async setLeaderAccess(
    @Param('personId', ParseUUIDPipe) personId: string,
    @Body() dto: SetLeaderAccessDto,
    @CurrentUser('id') changedBy: string,
  ): Promise<LeaderAccess> {
    return this.authService.setLeaderAccess(personId, dto.enabled, changedBy);
  }

  @Public()
  @Post('invitations/accept')
  @ApiOperation({ summary: 'Accept an invitation and create an admin account' })
  @ApiResponse({ status: 201, description: 'Account created successfully' })
  async acceptInvitation(
    @Body() dto: AcceptInvitationDto,
  ): Promise<{ message: string }> {
    return this.authService.acceptInvitation(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with username/email and password' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body() loginDto: LoginDto,
    @Req() req: Request,
  ): Promise<AuthResponse> {
    const ip = req.ip || req.socket.remoteAddress;
    return await this.authService.login(loginDto, ip);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refresh(
    @Body() body: RefreshTokenDto,
  ): Promise<AuthResponse> {
    return await this.authService.refreshTokens(body.userId, body.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout (invalidate refresh token)' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  async logout(
    @CurrentUser('id') userId: string,
  ): Promise<{ message: string }> {
    await this.authService.logout(userId);
    return { message: 'Logout successful' };
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getProfile(@CurrentUser() user: User): Partial<User> {
    const profile: Partial<User> = { ...user };
    delete profile.password;
    delete profile.refreshToken;
    delete profile.resetToken;
    delete profile.verificationToken;
    return profile;
  }
}
