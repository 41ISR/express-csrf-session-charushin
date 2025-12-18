import { useNavigate } from "react-router-dom"
import { useAuthStore } from "../store/useAuthStore"

const SignUp = () => {
    const navigate = useNavigate()
    const { fetchCsrfToken, csrfToken, apiUrl } = useAuthStore()

    const handleSubmit = async (e) => {
        e.preventDefault()
        
        const user = {
            email: e.target.email.value,
            password: e.target.password.value
        }

        try {
            const token = csrfToken || await fetchCsrfToken()
            const res = await fetch(`${apiUrl}/auth/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-csrf-token": token
                },
                body: JSON.stringify(user),
                credentials: "include"
            })

            if (!res.ok) throw new Error(res.statusText)

            navigate("/")
        } catch {}
    }

    return (
        <div className="container">

            <h1>🎮 Кликер Игра</h1>
            <p className="subtitle">Демонстрация CSRF + CORS + Sessions</p>

            <div className="forms">
                <div className="form-card">
                    <h2>Регистрация</h2>
                    <form onSubmit={handleSubmit}>
                        <input id="email" name="email" type="email" placeholder="Почта" required />
                        <input id="password" name="password" type="password" placeholder="Пароль (мин. 6 символов)" required />
                        <button type="submit">Зарегистрироваться</button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default SignUp