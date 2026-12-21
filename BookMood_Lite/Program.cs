using BookMood.Data;
using BookMood.Services;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();
builder.Services.AddDbContext<BookMoodDbContext>(options =>
    options.UseSqlite(
        builder.Configuration.GetConnectionString("BookMoodDbContext")
        ?? throw new InvalidOperationException("The BookMoodDbContext connection string is missing.")));
builder.Services.AddHttpClient<AiRecommendationService>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();

await using (var scope = app.Services.CreateAsyncScope())
{
    var database = scope.ServiceProvider.GetRequiredService<BookMoodDbContext>();
    await database.Database.EnsureCreatedAsync();
}

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Books}/{action=Index}/{id?}");

app.Run();
