FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Sklep.Intranet/Sklep.Intranet.csproj Sklep.Intranet/
COPY Sklep.Data/Sklep.Data.csproj Sklep.Data/
COPY Sklep.Infrastructure/Sklep.Infrastructure.csproj Sklep.Infrastructure/
COPY Sklep.Interfaces/Sklep.Interfaces.csproj Sklep.Interfaces/
COPY Sklep.Models/Sklep.Models.csproj Sklep.Models/
COPY Sklep.Services/Sklep.Services.csproj Sklep.Services/

RUN dotnet restore Sklep.Intranet/Sklep.Intranet.csproj

COPY . .
WORKDIR /src/Sklep.Intranet
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

ENV ASPNETCORE_URLS=http://+:8080
ENV DOTNET_RUNNING_IN_CONTAINER=true

EXPOSE 8080

COPY --from=build /app/publish .
COPY --from=build /src/Frontend/Sklep.Intranet.Frontend/src/assets/ZdjeciaKursowSklepKursy ./SeedData/CourseImageLibrary

ENTRYPOINT ["dotnet", "Sklep.Intranet.dll"]
