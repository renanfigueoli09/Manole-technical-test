import { AuthDTO } from "@auth/dto/auth.dto";
import { AuthService } from "@auth/services/auth.service";
import { Body, Controller, Post } from "@nestjs/common";
import { ApiExcludeEndpoint } from "@nestjs/swagger";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post()
  @ApiExcludeEndpoint()
  auth(@Body() body: AuthDTO) {
    return this.authService.validate(body.client_id, body.client_secret);
  }
}
