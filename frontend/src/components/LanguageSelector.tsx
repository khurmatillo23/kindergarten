import { Button } from './ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { useLanguage } from '../contexts/LanguageContext'
import { languageOptions } from '../i18n/index'

export default function LanguageSelector() {
  const { language, setLanguage } = useLanguage()

  const currentLanguage = languageOptions.find(opt => opt.code === language)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" title="Change Language">
          <span className="text-lg">{currentLanguage?.flag || '🌐'}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languageOptions.map((option) => (
          <DropdownMenuItem
            key={option.code}
            onClick={() => setLanguage(option.code)}
            className={language === option.code ? 'bg-accent' : ''}
          >
            <span className="mr-2 text-lg">{option.flag}</span>
            <span>{option.name}</span>
            {language === option.code && (
              <span className="ml-auto text-primary">✓</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

