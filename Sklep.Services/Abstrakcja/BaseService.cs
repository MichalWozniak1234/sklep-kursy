using System;
using System.Collections.Generic;
using System.Text;
using Sklep.Data.Data;

namespace Sklep.Services.Abstrakcja
{
    public abstract class BaseService
    {
        protected readonly SklepDbContext _context;

        public BaseService(SklepDbContext context)
        {
            _context = context;
        }
    }
}
