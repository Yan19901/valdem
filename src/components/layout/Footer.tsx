import Link from 'next/link'
import { Instagram, Facebook, Mail, Phone, MapPin } from 'lucide-react'

export default function Footer() {
  const footerSections = [
    {
      title: 'Покупателям',
      links: [
        { name: 'Доставка и оплата', href: '/delivery' },
        { name: 'Возврат и обмен', href: '/returns' },
        { name: 'Размерная сетка', href: '/size-guide' },
        { name: 'Уход за изделиями', href: '/care' },
      ],
    },
    {
      title: 'О компании',
      links: [
        { name: 'О нас', href: '/about' },
        { name: 'Вакансии', href: '/careers' },
        { name: 'Новости', href: '/news' },
        { name: 'Контакты', href: '/contacts' },
      ],
    },
    {
      title: 'Помощь',
      links: [
        { name: 'FAQ', href: '/faq' },
        { name: 'Служба поддержки', href: '/support' },
        { name: 'Отзывы', href: '/reviews' },
        { name: 'Программа лояльности', href: '/loyalty' },
      ],
    },
  ]

  return (
    <footer className="bg-secondary border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand & Contact */}
          <div className="space-y-4">
            <h3 className="text-2xl font-serif font-bold text-primary">ValDem</h3>
            <p className="text-sm text-muted-foreground">
              Элегантная женская одежда для современных и стильных женщин
            </p>
            
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm text-foreground">
                <Phone className="h-4 w-4" />
                <span>+7 (495) 123-45-67</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-foreground">
                <Mail className="h-4 w-4" />
                <span>info@valdem.ru</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-foreground">
                <MapPin className="h-4 w-4" />
                <span>Москва, ул. Тверская 15</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex space-x-4 pt-4">
              <a
                href="#"
                className="text-muted-foreground hover:text-accent transition-colors"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-accent transition-colors"
              >
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Footer Links */}
          {footerSections.map((section) => (
            <div key={section.title} className="space-y-4">
              <h4 className="font-semibold text-foreground">{section.title}</h4>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-accent transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-muted-foreground">
            © 2024 ValDem. Все права защищены.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link
              href="/privacy"
              className="text-sm text-muted-foreground hover:text-accent transition-colors"
            >
              Политика конфиденциальности
            </Link>
            <Link
              href="/terms"
              className="text-sm text-muted-foreground hover:text-accent transition-colors"
            >
              Условия использования
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}