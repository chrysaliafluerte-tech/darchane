import React, { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { Container, Navbar, Nav, Button, Card, Row, Col, Form, Table, Badge } from "react-bootstrap";
import API from "./api";

function HomePage() {
  const [temples, setTemples] = useState([]);

  useEffect(() => {
    API.get("/temples").then((res) => setTemples(res.data)).catch(console.error);
  }, []);

  return (
    <Container className="py-4">
      <div className="p-4 rounded bg-warning text-dark mb-4">
        <h2>DarshanEase — Temple Darshan Ticket Booking</h2>
        <p className="mb-0">
          Reserve darshan slots in advance, check live seat availability, and manage bookings without long queues.
        </p>
      </div>
      <h4>Featured Temples</h4>
      <Row className="g-3 mt-1">
        {temples.slice(0, 3).map((t) => (
          <Col md={4} key={t._id}>
            <Card className="h-100 shadow-sm">
              {t.imageUrl && (
                <Card.Img
                  variant="top"
                  src={t.imageUrl}
                  alt={t.templeName}
                  style={{ height: "170px", objectFit: "cover" }}
                />
              )}
              <Card.Body>
                <Card.Title>{t.templeName}</Card.Title>
                <Card.Text className="text-muted small">{t.location}</Card.Text>
                <Card.Text className="small">
                  Open: {t.darshanStartTime} — Close: {t.darshanEndTime}
                </Card.Text>
                <Button as={Link} to="/temples" variant="danger" size="sm">
                  View Slots
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}

function AuthPage({ setUser }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("devotee");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const payload = isRegister ? { name, email, password, role } : { email, password };
      const { data } = await API.post(endpoint, payload);
      localStorage.setItem("darshan_token", data.token);
      localStorage.setItem("darshan_user", JSON.stringify(data.user));
      setUser(data.user);
      if (data.user.role === "admin") navigate("/admin");
      else if (data.user.role === "organizer") navigate("/organizer");
      else navigate("/temples");
    } catch (err) {
      alert(err.response?.data?.message || "Authentication failed");
    }
  };

  return (
    <Container className="py-4" style={{ maxWidth: "440px" }}>
      <Card className="p-4 shadow-sm">
        <h3 className="mb-3">{isRegister ? "Devotee / Organizer Sign Up" : "Login to DarshanEase"}</h3>
        <Form onSubmit={handleSubmit}>
          {isRegister && (
            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control value={name} onChange={(e) => setName(e.target.value)} required />
            </Form.Group>
          )}
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Form.Group>
          {isRegister && (
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="devotee">Devotee</option>
                <option value="organizer">Temple Organizer</option>
                <option value="admin">Admin</option>
              </Form.Select>
            </Form.Group>
          )}
          <Button type="submit" variant="danger" className="w-100">
            {isRegister ? "Create Account" : "Login"}
          </Button>
        </Form>
        <Button variant="link" className="mt-2" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "Already registered? Login" : "Need an account? Sign up"}
        </Button>
      </Card>
    </Container>
  );
}

function TemplesAndSlotsPage() {
  const [temples, setTemples] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedTemple, setSelectedTemple] = useState("");
  const [darshanType, setDarshanType] = useState("Normal");
  const [ticketsCount, setTicketsCount] = useState(1);
  const [donationAmount, setDonationAmount] = useState(0);
  const navigate = useNavigate();

  const loadData = async (templeId = "") => {
    try {
      const [tRes, sRes] = await Promise.all([
        API.get("/temples"),
        API.get("/slots", { params: templeId ? { templeId } : {} })
      ]);
      setTemples(tRes.data);
      setSlots(sRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const bookSlot = async (slot) => {
    if (!localStorage.getItem("darshan_token")) {
      alert("Please login first to book a darshan slot.");
      navigate("/login");
      return;
    }
    try {
      await API.post("/bookings", {
        templeId: slot.templeId?._id || slot.templeId,
        slotId: slot._id,
        darshanType,
        ticketsCount: Number(ticketsCount),
        donationAmount: Number(donationAmount) || 0
      });
      alert("Darshan slot booked!");
      loadData(selectedTemple);
      navigate("/bookings");
    } catch (err) {
      alert(err.response?.data?.message || "Booking failed");
    }
  };

  return (
    <Container className="py-4">
      <h3>Temples & Available Darshan Slots</h3>
      <Row className="g-2 my-3">
        <Col md={4}>
          <Form.Select
            value={selectedTemple}
            onChange={(e) => {
              setSelectedTemple(e.target.value);
              loadData(e.target.value);
            }}
          >
            <option value="">All Temples</option>
            {temples.map((t) => (
              <option key={t._id} value={t._id}>{t.templeName}</option>
            ))}
          </Form.Select>
        </Col>
        <Col md={3}>
          <Form.Select value={darshanType} onChange={(e) => setDarshanType(e.target.value)}>
            <option value="Normal">Normal Darshan</option>
            <option value="VIP">VIP Darshan</option>
          </Form.Select>
        </Col>
        <Col md={2}>
          <Form.Control
            type="number"
            min="1"
            value={ticketsCount}
            onChange={(e) => setTicketsCount(e.target.value)}
            placeholder="Devotees"
          />
        </Col>
        <Col md={3}>
          <Form.Control
            type="number"
            min="0"
            value={donationAmount}
            onChange={(e) => setDonationAmount(e.target.value)}
            placeholder="Optional Donation"
          />
        </Col>
      </Row>

      <Row className="g-3">
        {slots.map((slot) => (
          <Col md={4} key={slot._id}>
            <Card className="h-100 p-3 shadow-sm">
              <h5>{slot.darshanName}</h5>
              <div className="text-muted small mb-2">
                Temple: {slot.templeId?.templeName || "Temple"} ({slot.templeId?.location || ""})
              </div>
              <p className="mb-1 small"><strong>Date:</strong> {slot.date}</p>
              <p className="mb-1 small"><strong>Timing:</strong> {slot.startTime} - {slot.endTime}</p>
              <p className="mb-1 small"><strong>Available Seats:</strong> {slot.availableSeats}</p>
              <p className="mb-3 small">
                <strong>Normal:</strong> {slot.normalPrice} | <strong>VIP:</strong> {slot.vipPrice}
              </p>
              <Button
                variant="primary"
                size="sm"
                disabled={slot.availableSeats < 1}
                onClick={() => bookSlot(slot)}
              >
                {slot.availableSeats > 0 ? "Book Now" : "Sold Out"}
              </Button>
            </Card>
          </Col>
        ))}
        {slots.length === 0 && (
          <Col>
            <Card className="p-4 text-center text-muted">
              No darshan slots available yet. Login as an Organizer to create a temple and slot.
            </Card>
          </Col>
        )}
      </Row>
    </Container>
  );
}

function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);

  const loadBookings = () => {
    API.get("/bookings/my").then((res) => setBookings(res.data)).catch(console.error);
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    await API.patch(`/bookings/${id}/cancel`);
    loadBookings();
  };

  return (
    <Container className="py-4">
      <h3>My Bookings</h3>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Booking ID</th>
            <th>Temple</th>
            <th>Darshan</th>
            <th>Tickets</th>
            <th>Total</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b._id}>
              <td>{b._id.slice(-8)}</td>
              <td>{b.templeId?.templeName || "Temple"}</td>
              <td>{b.slotId?.darshanName || b.darshanType}</td>
              <td>{b.ticketsCount}</td>
              <td>{b.totalAmount}</td>
              <td>
                <Badge bg={b.status === "Confirmed" ? "success" : "secondary"}>
                  {b.status}
                </Badge>
              </td>
              <td>
                {b.status === "Confirmed" && (
                  <Button variant="outline-danger" size="sm" onClick={() => handleCancel(b._id)}>
                    Cancel
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}

function OrganizerPage() {
  const [stats, setStats] = useState({ templesCount: 0, darshansCount: 0, bookingsCount: 0, temples: [] });
  const [templeName, setTempleName] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [templeId, setTempleId] = useState("");
  const [darshanName, setDarshanName] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("08:00 AM");
  const [endTime, setEndTime] = useState("11:00 AM");
  const [availableSeats, setAvailableSeats] = useState(100);
  const [normalPrice, setNormalPrice] = useState(50);
  const [vipPrice, setVipPrice] = useState(200);

  const loadStats = async () => {
    try {
      const { data } = await API.get("/organizer/stats");
      setStats(data);
      if (data.temples?.length && !templeId) {
        setTempleId(data.temples[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const addTemple = async (e) => {
    e.preventDefault();
    try {
      await API.post("/temples", { templeName, location, description, imageUrl });
      setTempleName("");
      setLocation("");
      setDescription("");
      setImageUrl("");
      alert("Temple created!");
      loadStats();
    } catch (err) {
      alert(err.response?.data?.message || "Could not create temple");
    }
  };

  const addSlot = async (e) => {
    e.preventDefault();
    try {
      await API.post("/slots", {
        templeId,
        darshanName,
        date,
        startTime,
        endTime,
        availableSeats: Number(availableSeats),
        normalPrice: Number(normalPrice),
        vipPrice: Number(vipPrice)
      });
      setDarshanName("");
      alert("Darshan slot created!");
      loadStats();
    } catch (err) {
      alert(err.response?.data?.message || "Could not create slot");
    }
  };

  return (
    <Container className="py-4">
      <h3>Organizer Dashboard</h3>
      <Row className="g-3 mb-4">
        <Col md={4}><Card className="p-3"><h6>Temples</h6><h3>{stats.templesCount}</h3></Card></Col>
        <Col md={4}><Card className="p-3"><h6>Darshans</h6><h3>{stats.darshansCount}</h3></Card></Col>
        <Col md={4}><Card className="p-3"><h6>Total Bookings</h6><h3>{stats.bookingsCount}</h3></Card></Col>
      </Row>

      <Row className="g-4">
        <Col md={6}>
          <Card className="p-3 shadow-sm">
            <h5>Register Temple</h5>
            <Form onSubmit={addTemple}>
              <Form.Control className="mb-2" placeholder="Temple Name" value={templeName} onChange={(e) => setTempleName(e.target.value)} required />
              <Form.Control className="mb-2" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
              <Form.Control className="mb-2" placeholder="Image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
              <Form.Control className="mb-2" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
              <Button type="submit" variant="success" className="w-100">Save Temple</Button>
            </Form>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="p-3 shadow-sm">
            <h5>Create Darshan Slot</h5>
            <Form onSubmit={addSlot}>
              <Form.Select className="mb-2" value={templeId} onChange={(e) => setTempleId(e.target.value)} required>
                <option value="">Select Temple</option>
                {stats.temples?.map((t) => (
                  <option key={t._id} value={t._id}>{t.templeName}</option>
                ))}
              </Form.Select>
              <Form.Control className="mb-2" placeholder="Darshan Name (e.g. Sarva Darshan)" value={darshanName} onChange={(e) => setDarshanName(e.target.value)} required />
              <Form.Control className="mb-2" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              <Row className="g-2 mb-2">
                <Col><Form.Control placeholder="Start Time" value={startTime} onChange={(e) => setStartTime(e.target.value)} /></Col>
                <Col><Form.Control placeholder="End Time" value={endTime} onChange={(e) => setEndTime(e.target.value)} /></Col>
              </Row>
              <Row className="g-2 mb-2">
                <Col><Form.Control type="number" placeholder="Seats" value={availableSeats} onChange={(e) => setAvailableSeats(e.target.value)} /></Col>
                <Col><Form.Control type="number" placeholder="Normal Price" value={normalPrice} onChange={(e) => setNormalPrice(e.target.value)} /></Col>
                <Col><Form.Control type="number" placeholder="VIP Price" value={vipPrice} onChange={(e) => setVipPrice(e.target.value)} /></Col>
              </Row>
              <Button type="submit" variant="primary" className="w-100">Add Darshan Slot</Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

function AdminPage() {
  const [summary, setSummary] = useState({
    usersCount: 0,
    organizersCount: 0,
    templesCount: 0,
    darshansCount: 0,
    bookingsCount: 0
  });

  useEffect(() => {
    API.get("/admin/dashboard").then((res) => setSummary(res.data)).catch(console.error);
  }, []);

  return (
    <Container className="py-4">
      <h3>DarshanEase Admin Dashboard</h3>
      <Row className="g-3">
        <Col md={2}><Card className="p-3"><h6>Users</h6><h3>{summary.usersCount}</h3></Card></Col>
        <Col md={2}><Card className="p-3"><h6>Organizers</h6><h3>{summary.organizersCount}</h3></Card></Col>
        <Col md={3}><Card className="p-3"><h6>Temples</h6><h3>{summary.templesCount}</h3></Card></Col>
        <Col md={2}><Card className="p-3"><h6>Darshans</h6><h3>{summary.darshansCount}</h3></Card></Col>
        <Col md={3}><Card className="p-3"><h6>Bookings</h6><h3>{summary.bookingsCount}</h3></Card></Col>
      </Row>
    </Container>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("darshan_user");
    return saved ? JSON.parse(saved) : null;
  });
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("darshan_token");
    localStorage.removeItem("darshan_user");
    setUser(null);
    navigate("/login");
  };

  return (
    <>
      <Navbar bg="dark" variant="dark" expand="lg">
        <Container>
          <Navbar.Brand as={Link} to="/">DarshanEase</Navbar.Brand>
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            <Nav.Link as={Link} to="/temples">Temples</Nav.Link>
            {user && <Nav.Link as={Link} to="/bookings">My Bookings</Nav.Link>}
            {(user?.role === "organizer" || user?.role === "admin") && (
              <Nav.Link as={Link} to="/organizer">Organizer</Nav.Link>
            )}
            {user?.role === "admin" && (
              <Nav.Link as={Link} to="/admin">Admin</Nav.Link>
            )}
          </Nav>
          <div className="d-flex align-items-center gap-2">
            {user && <span className="text-light small">({user.name})</span>}
            {user ? (
              <Button variant="outline-light" size="sm" onClick={logout}>Logout</Button>
            ) : (
              <Button as={Link} to="/login" variant="warning" size="sm">Login</Button>
            )}
          </div>
        </Container>
      </Navbar>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthPage setUser={setUser} />} />
        <Route path="/temples" element={<TemplesAndSlotsPage />} />
        <Route path="/bookings" element={<MyBookingsPage />} />
        <Route path="/organizer" element={<OrganizerPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </>
  );
}
