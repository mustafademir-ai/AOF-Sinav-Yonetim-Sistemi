using AOFPro1.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// ================================================================
// 1. CORS AYARI (Endüstri Standardý - Sadece belirli hedefe izin ver)
// ================================================================
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowNextjs", policy =>
    {
        // Profesyonel yaklaþým: Sadece Next.js'in çalýþtýðý adrese izin verilir.
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyMethod()     // GET, POST, PUT, DELETE hepsine izin ver
              .AllowAnyHeader()     // Tüm veri baþlýklarýna izin ver
              .AllowCredentials();  // Gelecekte Cookie veya JWT Token kullanacaksanýz bu satýr þarttýr!
    });
});

// JSON Döngüsel Referans Hatasýný Engelleme
builder.Services.AddControllers().AddJsonOptions(x =>
    x.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// VERÝTABANI BAÐLANTISI
builder.Services.AddDbContext<AofDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

// ================================================================
// 2. HTTP ÝSTEK BORU HATTI (MIDDLEWARE PIPELINE)
// Not: Buradaki sýralama çok kritiktir, yerleri deðiþtirilmemelidir.
// ================================================================

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// ================================================================
// ÝÞTE EKSÝK OLAN VE FOTOÐRAFLARI DIÞARI AÇAN SÝHÝRLÝ KOD BURASI!
// ================================================================
app.UseStaticFiles();

// CORS KURALI: UseRouting'den sonra (varsa), UseAuthorization'dan kesinlikle ÖNCE olmalýdýr.
app.UseCors("AllowNextjs");

app.UseAuthorization();

app.MapControllers();

app.Run();