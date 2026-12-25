const csharp = {
  id: 'csharp', title: 'C#', color: 'violet',
  category: 'Languages',
  description: 'Modern C# and .NET: records, LINQ, async, collections and testing',
  sections: [
    {
      title: 'Basics',
      items: [
        { label: 'Variables and strings', language: 'csharp', code: `int count = 3;\nvar name = "Ada";               // type worked out by the compiler\nconst double Pi = 3.14159;\nstring? nickname = null;        // ? means it may be null\n\nConsole.WriteLine($"{name} has {count} items, {Pi:F2}");\nstring json = """\n    { "name": "Ada" }\n    """;\nint n = int.Parse("42");\nbool ok = int.TryParse("x", out int value);   // false, no exception` },
        { label: 'Control flow', language: 'csharp', code: `foreach (var item in items) Console.WriteLine(item);\nfor (int i = 0; i < 3; i++) { }\n\nstring size = n switch\n{\n    < 0 => "negative",\n    0 => "zero",\n    > 0 and < 10 => "small",\n    _ => "large",\n};` },
        { label: 'Null handling', language: 'csharp', code: `int length = nickname?.Length ?? 0;\nnickname ??= "guest";\nif (nickname is not null) Console.WriteLine(nickname);\nArgumentNullException.ThrowIfNull(nickname);` },
        { label: 'Methods', language: 'csharp', code: `static int Add(int a, int b = 1) => a + b;\nAdd(b: 2, a: 1);                 // named arguments\n\nstatic (int Min, int Max) Range(int[] xs) => (xs.Min(), xs.Max());\nvar (min, max) = Range([3, 1, 2]);\n\nstatic int Sum(params int[] xs) => xs.Sum();` },
      ]
    },
    {
      title: 'Types',
      items: [
        { label: 'Classes and properties', language: 'csharp', code: `public class Account(string owner)          // primary constructor, C# 12\n{\n    public string Owner { get; } = owner;\n    public required string Currency { get; init; }\n    public decimal Balance { get; private set; }\n\n    public void Deposit(decimal amount)\n    {\n        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));\n        Balance += amount;\n    }\n}\nvar a = new Account("Ada") { Currency = "NGN" };` },
        { label: 'Records', language: 'csharp', code: `public record User(int Id, string Name);\n\nvar u = new User(1, "Ada");\nvar v = u with { Name = "Grace" };       // a changed copy\nu == new User(1, "Ada");                 // true: compared by value\nvar (id, userName) = u;\npublic readonly record struct Point(int X, int Y);` },
        { label: 'Interfaces, inheritance, generics', language: 'csharp', code: `public interface IShape { double Area(); }\npublic abstract class Shape : IShape\n{\n    public abstract double Area();\n    public virtual string Name => "shape";\n}\npublic sealed class Square(double side) : Shape\n{\n    public override double Area() => side * side;\n}\n\nT Largest<T>(IEnumerable<T> xs) where T : IComparable<T> => xs.Max()!;` },
        { label: 'Pattern matching', language: 'csharp', code: `string Describe(object o) => o switch\n{\n    int i when i > 100 => "big number",\n    string { Length: 0 } => "empty text",\n    User { Id: 1, Name: var n } => $"first user {n}",\n    int[] and [var first, .., var last] => $"{first} to {last}",\n    null => "nothing",\n    _ => o.GetType().Name,\n};` },
        { label: 'Enums and extension methods', language: 'csharp', code: `public enum Status { Active, Banned }\nEnum.TryParse<Status>("Active", out var status);\n\npublic static class TextExtensions\n{\n    public static string Shorten(this string s, int max) =>\n        s.Length <= max ? s : s[..max] + "…";\n}\n"hello world".Shorten(5);          // "hello…"` },
      ]
    },
    {
      title: 'Collections & LINQ',
      items: [
        { label: 'Collections', language: 'csharp', code: `List<int> list = [1, 2, 3];\nlist.Add(4); list.Remove(2); list.Count;\nint[] array = [.. list, 5];        // spread\narray[^1]; array[1..3];            // last item, a range\n\nvar ages = new Dictionary<string, int> { ["ada"] = 36 };\nages.TryGetValue("bob", out int age);\nages.GetValueOrDefault("bob", 0);\n\nvar set = new HashSet<int>(list);\nvar queue = new Queue<int>(); var stack = new Stack<int>();\nvar heap = new PriorityQueue<string, int>();   // smallest priority first` },
        { label: 'LINQ', language: 'csharp', code: `var names = users\n    .Where(u => u.Age > 18)\n    .OrderBy(u => u.Name).ThenByDescending(u => u.Age)\n    .Select(u => u.Name)\n    .ToList();                      // nothing runs until here\n\nusers.Any(u => u.Age > 60);\nusers.FirstOrDefault(u => u.Id == 1);\nusers.Sum(u => u.Age); users.Average(u => u.Age); users.MaxBy(u => u.Age);\nusers.GroupBy(u => u.City).Select(g => new { City = g.Key, Count = g.Count() });\nusers.ToDictionary(u => u.Id);\norders.SelectMany(o => o.Lines).Distinct().Skip(10).Take(5).Chunk(2);` },
        { label: 'Join', language: 'csharp', code: `var rows = orders.Join(users,\n    o => o.UserId, u => u.Id,\n    (o, u) => new { u.Name, o.Total });` },
      ]
    },
    {
      title: 'Async & Errors',
      items: [
        { label: 'async and await', language: 'csharp', code: `async Task<string> LoadAsync(string url, CancellationToken ct = default)\n{\n    using var response = await http.GetAsync(url, ct);\n    response.EnsureSuccessStatusCode();\n    return await response.Content.ReadAsStringAsync(ct);\n}\n\nvar pages = await Task.WhenAll(urls.Select(u => LoadAsync(u)));   // together\nusing var cts = new CancellationTokenSource(TimeSpan.FromSeconds(5));\nawait LoadAsync(url, cts.Token);`, note: 'Never call .Result or .Wait() on a task: it can deadlock. Return Task, not async void.' },
        { label: 'Exceptions and using', language: 'csharp', code: `try\n{\n    Process();\n}\ncatch (HttpRequestException e) when (e.StatusCode == HttpStatusCode.NotFound)\n{\n    Console.WriteLine("missing");\n}\ncatch (Exception)\n{\n    throw;                         // keeps the stack trace; "throw e" loses it\n}\nfinally { Cleanup(); }\n\nusing var file = File.OpenRead("a.txt");   // closed at the end of the scope` },
        { label: 'Files and JSON', language: 'csharp', code: `string text = await File.ReadAllTextAsync("in.txt");\nawait File.WriteAllLinesAsync("out.txt", ["a", "b"]);\n\nstring json = JsonSerializer.Serialize(user, new JsonSerializerOptions { WriteIndented = true });\nUser? back = JsonSerializer.Deserialize<User>(json);` },
      ]
    },
    {
      title: 'ASP.NET Core & Tooling',
      items: [
        { label: 'Minimal API', language: 'csharp', code: `var builder = WebApplication.CreateBuilder(args);\nbuilder.Services.AddScoped<IUserStore, SqlUserStore>();\nvar app = builder.Build();\n\napp.MapGet("/users/{id:int}", async (int id, IUserStore store) =>\n    await store.Find(id) is { } user ? Results.Ok(user) : Results.NotFound());\napp.MapPost("/users", (User user) => Results.Created($"/users/{user.Id}", user));\napp.Run();` },
        { label: 'Service lifetimes', language: 'text', code: `Singleton    one for the whole app\nScoped       one per web request (database contexts)\nTransient    a new one every time\nNever put a scoped service inside a singleton` },
        { label: 'Entity Framework Core', language: 'csharp', code: `public class AppDb(DbContextOptions<AppDb> options) : DbContext(options)\n{\n    public DbSet<User> Users => Set<User>();\n}\nvar adults = await db.Users.AsNoTracking().Where(u => u.Age >= 18).ToListAsync();\ndb.Users.Add(new User { Name = "Ada" });\nawait db.SaveChangesAsync();\nvar withOrders = await db.Users.Include(u => u.Orders).ToListAsync();   // avoids N+1` },
        { label: 'xUnit tests', language: 'csharp', code: `public class MathTests\n{\n    [Fact]\n    public void Adds() => Assert.Equal(3, Calc.Add(1, 2));\n\n    [Theory]\n    [InlineData(0, 1)]\n    [InlineData(5, 120)]\n    public void Factorial(int n, int expected) => Assert.Equal(expected, Calc.Factorial(n));\n\n    [Fact]\n    public async Task Rejects() =>\n        await Assert.ThrowsAsync<ArgumentException>(() => Calc.LoadAsync(""));\n}` },
        { label: 'dotnet CLI', language: 'bash', code: `dotnet new webapi -n Shop\ndotnet run\ndotnet watch\ndotnet test\ndotnet add package Dapper\ndotnet ef migrations add AddUsers && dotnet ef database update\ndotnet publish -c Release` },
      ]
    },
  ]
}

export default csharp
