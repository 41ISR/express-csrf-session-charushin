import { useRef, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuthStore } from "../store/useAuthStore"

const Index = () => {
    const navigate = useNavigate()
    const formRef = useRef(null)
    const { user, fetchCsrfToken, csrfToken, apiUrl } = useAuthStore()
    const [clicks, setClicks] = useState(user?.clicks || 0)
    const clickRef = useRef(user?.clicks || 0)
    const [leaders, setLeaders] = useState([])

    const loadLeaderboard = async () => {
        try {
            const res = await fetch(`${apiUrl}/leaderboard`, {
                credentials: "include"
            })
            if (!res.ok) {
                return
            }
            const data = await res.json()
            setLeaders(data)
        } catch {}
    }

    useEffect(() => {
        if (user) {
            setClicks(user.clicks || 0)
            clickRef.current = user.clicks || 0
        }
        loadLeaderboard()
    }, [user])

    const handleSubmit = async () => {
        try {
            const token = csrfToken || await fetchCsrfToken()
            const res = await fetch(`${apiUrl}/click`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        "x-csrf-token": token
                    },
                    body: JSON.stringify({clicks: clickRef.current})
                }
            )
            if (res.ok) {
                loadLeaderboard()
            }
        } catch {}
    }

    useEffect(() => {
        const interval = setInterval(() => {
            if (formRef.current) {
                handleSubmit()
            }
        }, 5000)

        return () => {clearInterval(interval)}
    })

    useEffect(() => {
        clickRef.current = clicks
    }, [clicks])

    const handleClick = () => {
        setClicks((val) => val + 1)
    }

    const handleLogout = () => {
        navigate("/logout")
    }

    return (
        <div className="container">

            <div className="header">
                <h1>🎮 Кликер Игра</h1>
                <div className="user-info">
                    <span><strong>{user?.email}</strong></span>
                    <button onClick={handleLogout} className="logout-btn">Выйти</button>
                </div>
            </div>
            <div className="game-area">

                <div className="click-counter">
                    <h2>Твои клики</h2>
                    <div className="clicks-display">{clicks}</div>
                    <form onSubmit={(e) => e.preventDefault()} ref={formRef}>
                            <button className="click-button" onClick={handleClick}>👆 КЛИКНИ!</button>
                    </form>
                </div>

                <div className="leaderboard">
                    <h2>🏆 Топ-10 игроков</h2>
                    <ol>
                        {leaders.map((item, index) => (
                            <li
                                key={item.userId}
                                className={item.userId === user?.userId ? "current-user" : ""}
                            >
                                <span className="rank">#{index + 1}</span>
                                <span className="username">{item.email}</span>
                                <span className="score">{item.clicks} кликов</span>
                            </li>
                        ))}
                    </ol>
                </div>

            </div>
        </div>
    )
}

export default Index