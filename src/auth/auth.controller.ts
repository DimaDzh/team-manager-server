import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

interface AuthenticatedRequest {
  user: {
    id: string;
    email: string;
    role: string;
  };
}
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { InviteService } from './invite.service';
import { LoginDto } from './dto/login.dto';
import { InviteUserDto } from './dto/invite-user.dto';
import { SetPasswordDto } from './dto/set-password.dto';
import { ValidateInviteResponseDto } from './dto/validate-invite-response.dto';
import { Roles } from './roles.decorator';
import { RolesGuard } from './roles.guard';
import { Role } from '@prisma/client';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private inviteService: InviteService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  async getProfile(@Request() req: AuthenticatedRequest) {
    return this.authService.getProfile(req.user.id);
  }

  @Post('invite')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  async inviteUser(
    @Body() inviteDto: InviteUserDto,
    @Request() req: AuthenticatedRequest,
  ) {
    return this.inviteService.inviteUser(inviteDto, req.user.id);
  }

  @Post('complete-invitation')
  @HttpCode(HttpStatus.OK)
  async completeInvitation(@Body() setPasswordDto: SetPasswordDto) {
    return this.inviteService.completeInvitation(
      setPasswordDto.token,
      setPasswordDto.password,
    );
  }

  @Post('validate-invite')
  @HttpCode(HttpStatus.OK)
  async validateInvite(
    @Body() body: { token: string },
  ): Promise<ValidateInviteResponseDto> {
    return this.inviteService.validateInviteToken(body.token);
  }
}
