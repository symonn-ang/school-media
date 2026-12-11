using api.Data;
using api.Exceptions;
using api.Models;
using api.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;
using Azure.Storage.Blobs;
using api.Services.Storage;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

var azureConnectionString = builder.Configuration["AzureStorage:ConnectionString"];

if (string.IsNullOrWhiteSpace(azureConnectionString))
{
    throw new InvalidOperationException(
        "Azure Storage connection string is not configured.");
}

builder.Services.AddSingleton(
    new BlobServiceClient(azureConnectionString));

builder.Services.AddScoped<BlobStorageService>();

var jwtSettings = builder.Configuration.GetSection("Jwt");

var secretKey = jwtSettings["Secret"]
    ?? throw new InvalidOperationException("JWT secret key is missing.");

var issuer = jwtSettings["Issuer"];
var audience = jwtSettings["Audience"];

if (string.IsNullOrWhiteSpace(issuer) ||
    string.IsNullOrWhiteSpace(audience))
{
    throw new InvalidOperationException("JWT issuer or audience is missing.");
}

var key = Encoding.UTF8.GetBytes(secretKey);

if (key.Length < 32)
{
    throw new InvalidOperationException("JWT secret key must be at least 32 bytes.");
}

builder.Services.AddAuthentication(x =>
{
    x.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    x.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    //x.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = issuer,

        ValidateAudience = true,
        ValidAudience = audience,

        ValidateLifetime = true,

        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),

        NameClaimType = "firstName",
        RoleClaimType = ClaimTypes.Role
    };

    //options.Events = new JwtBearerEvents
    //{
    //    OnMessageReceived = context =>
    //    {
    //        Console.WriteLine("JWT MESSAGE RECEIVED");

    //        if (context.Request.Headers.ContainsKey("Authorization"))
    //        {
    //            Console.WriteLine("Authorization header exists.");
    //        }
    //        else
    //        {
    //            Console.WriteLine("Authorization header is MISSING.");
    //        }

    //        return Task.CompletedTask;
    //    },

    //    OnAuthenticationFailed = context =>
    //    {
    //        Console.WriteLine("JWT AUTHENTICATION FAILED:");
    //        Console.WriteLine(context.Exception.ToString());

    //        return Task.CompletedTask;
    //    },

    //    OnTokenValidated = context =>
    //    {
    //        Console.WriteLine("JWT TOKEN VALIDATED SUCCESSFULLY!");

    //        return Task.CompletedTask;
    //    },

    //    OnChallenge = context =>
    //    {
    //        Console.WriteLine("JWT CHALLENGE:");
    //        Console.WriteLine($"Error: {context.Error}");
    //        Console.WriteLine($"Description: {context.ErrorDescription}");

    //        return Task.CompletedTask;
    //    }
    //};
});

builder.Services.AddAuthorization();

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddDbContext<SocContext>(options => options.UseSqlServer(builder
    .Configuration
    .GetConnectionString("DefaultConnection")
    ));

builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins(
            "http://localhost:5173",
            "https://gentle-rock-06e837000.3.azurestaticapps.net"
            )
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});


var app = builder.Build();


// Configure the HTTP request pipeline.
//if (app.Environment.IsDevelopment())
//{
    app.MapOpenApi();
//}

app.UseExceptionHandler();

app.UseHttpsRedirection();

app.UseCors("AllowReactApp");

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();
