using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using UFMDb.Application.Features.Auth;

namespace UFMDb.API.Controllers;

// Web: refresh token sadece HttpOnly cookie'de, gövdede dönmez.
public record AuthResponseDto(Guid UserId, string UserName, string Email, string Role, string AccessToken);

// Mobil: cookie yerine refresh token gövdede döner (X-Client-Platform: mobile başlığı ile).
public record MobileAuthResponseDto(Guid UserId, string UserName, string Email, string Role, string AccessToken, string RefreshToken);

public record RefreshRequest(string? RefreshToken);

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ISender _mediator;
    public AuthController(ISender mediator) => _mediator = mediator;

    private const string RefreshCookieName = "ufmdb_refresh";

    private bool IsMobile => Request.Headers["X-Client-Platform"] == "mobile";

    private void SetRefreshCookie(string token)
    {
        Response.Cookies.Append(RefreshCookieName, token, new CookieOptions
        {
            HttpOnly = true,
            Secure = true,              // HTTPS zorunlu (Azure'da zaten HTTPS)
            SameSite = SameSiteMode.None, // farklı domain (GitHub Pages ↔ Azure) için şart
            Expires = DateTimeOffset.UtcNow.AddMonths(1),
            Path = "/"
        });
    }

    private void ClearRefreshCookie()
    {
        Response.Cookies.Delete(RefreshCookieName, new CookieOptions { Path = "/" });
    }

    // Handler'ın dönüş tipine bağımlı olmasın diye alanlar tek tek alınıyor.
    private IActionResult AuthOk(Guid userId, string userName, string email, string role,
        string accessToken, string refreshToken)
    {
        if (IsMobile)
            return Ok(new MobileAuthResponseDto(userId, userName, email, role, accessToken, refreshToken));

        SetRefreshCookie(refreshToken);
        return Ok(new AuthResponseDto(userId, userName, email, role, accessToken));
    }

    private string? ReadRefreshToken(RefreshRequest? body) =>
        IsMobile ? body?.RefreshToken : Request.Cookies[RefreshCookieName];

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterCommand command)
    {
        var r = await _mediator.Send(command);
        return AuthOk(r.UserId, r.UserName, r.Email, r.Role, r.AccessToken, r.RefreshToken);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginCommand command)
    {
        var r = await _mediator.Send(command);
        return AuthOk(r.UserId, r.UserName, r.Email, r.Role, r.AccessToken, r.RefreshToken);
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] RefreshRequest? body)
    {
        var token = ReadRefreshToken(body);
        if (string.IsNullOrEmpty(token))
            return Unauthorized();

        var r = await _mediator.Send(new RefreshTokenCommand(token));
        // Rotasyon: web'de yeni token cookie'ye, mobilde gövdeye yazılır
        return AuthOk(r.UserId, r.UserName, r.Email, r.Role, r.AccessToken, r.RefreshToken);
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordCommand command)
    {
        await _mediator.Send(command);
        return Ok(); // e-posta sistemde var mı yok mu her koşulda aynı cevap — bkz. handler
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordCommand command)
    {
        await _mediator.Send(command);
        return NoContent();
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout(
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] RefreshRequest? body)
    {
        var token = ReadRefreshToken(body);
        if (!string.IsNullOrEmpty(token))
            await _mediator.Send(new LogoutCommand(token));

        if (!IsMobile) ClearRefreshCookie();
        return NoContent();
    }
}