import { Link } from 'react-router-dom'
import { ArrowRight, MapPin, Users, Globe, Calendar } from 'lucide-react'

export default function Company() {
  return (
    <div>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16">
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-shopify-text leading-tight">Sobre Shopyfi</h1>
          <p className="text-lg text-gray-500 mt-4 leading-relaxed">
            Estamos construyendo la plataforma de comercio que les da a los emprendedores las herramientas para crear, crecer y administrar su negocio.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Users, n: '10,000+', l: 'Empleados en todo el mundo' },
            { icon: Globe, n: '175+', l: 'Países con negocios activos' },
            { icon: MapPin, n: '15', l: 'Oficinas globales' },
            { icon: Calendar, n: '2006', l: 'Año de fundación' },
          ].map((s) => (
            <div key={s.l} className="bg-gray-50 rounded-2xl p-6 text-center">
              <s.icon size={24} className="text-shopify-green mx-auto mb-3" />
              <p className="text-2xl font-bold text-shopify-text">{s.n}</p>
              <p className="text-sm text-gray-500 mt-1">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-shopify-text mb-6">Nuestra historia</h2>
          <div className="space-y-6 text-gray-600 leading-relaxed">
            <p>
              Shopyfi nació cuando nuestros fundadores intentaron abrir una tienda online para vender tablas de snowboard. Frustrados con las opciones disponibles, decidieron crear su propia solución.
            </p>
            <p>
              Lo que empezó como una simple tienda online se convirtió en algo mucho más grande: una plataforma completa que hoy usan millones de negocios en más de 175 países. Desde emprendedores vendiendo desde su casa hasta marcas globales.
            </p>
            <p>
              Nuestra misión es hacer que el comercio sea mejor para todos. Creemos que el futuro del comercio pertenece a los emprendedores, y construimos las herramientas para que puedan competir con cualquiera.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <h2 className="text-3xl font-bold text-shopify-text mb-8">Nuestros valores</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Actúa como dueño', desc: 'Tomamos decisiones pensando en el largo plazo. Cada equipo opera con autonomía y responsabilidad sobre sus resultados.' },
            { title: 'Construye para los comerciantes', desc: 'Todo lo que hacemos empieza y termina con nuestros comerciantes. Si algo no les ayuda a vender más, no lo construimos.' },
            { title: 'Haz más con menos', desc: 'Valoramos la simplicidad y la eficiencia. Las limitaciones nos obligan a ser creativos y a enfocarnos en lo que importa.' },
          ].map((v) => (
            <div key={v.title} className="border border-gray-200 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-shopify-text mb-2">{v.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-shopify-green-dark py-16 text-center text-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold mb-3">¿Quieres trabajar con nosotros?</h2>
          <p className="text-white/70 mb-6">Estamos buscando personas que quieran cambiar el futuro del comercio.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/iniciar" className="bg-white text-shopify-green-dark font-semibold px-6 py-3 rounded-lg text-sm hover:bg-gray-100 transition-colors">
              Ver vacantes
            </Link>
            <Link to="/" className="text-sm text-white/70 hover:text-white flex items-center gap-1 transition-colors">
              Volver al inicio <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
