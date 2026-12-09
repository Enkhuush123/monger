import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.db.models import Place, SubscriptionOrder
from app.schemas.schemas import SubscriptionOrderCreate

router = APIRouter()

PLAN_PRICES = {
    "pro": 49000,          # per month
    "enterprise": 299000,  # per 3-month tourist season
}


@router.post("/orders")
def create_subscription_order(order_in: SubscriptionOrderCreate, db: Session = Depends(get_db)):
    """
    SmartPlace Pro / Enterprise багцын төлбөрийн нэхэмжлэх үүсгэх
    """
    plan_key = order_in.plan if order_in.plan in PLAN_PRICES else "pro"
    months = max(1, min(12, order_in.months))
    unit_price = PLAN_PRICES[plan_key]
    amount_mnt = unit_price * months if plan_key == "pro" else unit_price
    payment_ref = f"MGR-{plan_key.upper()}-{uuid.uuid4().hex[:6].upper()}"

    db_order = SubscriptionOrder(
        place_id=order_in.place_id,
        business_name=order_in.business_name,
        contact_phone=order_in.contact_phone,
        plan=plan_key,
        months=months if plan_key == "pro" else 3,
        amount_mnt=amount_mnt,
        status="pending",
        payment_ref=payment_ref,
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)

    return {
        "success": True,
        "order": db_order,
        "payment_instructions": {
            "bank": "Хаан Банк (Monger LLC)",
            "account": "5009-1234-5678",
            "reference": payment_ref,
            "amount_mnt": amount_mnt,
        },
    }


@router.post("/orders/{order_id}/confirm")
def confirm_subscription_order(order_id: int, db: Session = Depends(get_db)):
    """
    Төлбөр баталгаажуулж SmartPlace Verified + Featured эрхийг автоматаар асаах
    """
    order = db.query(SubscriptionOrder).filter(SubscriptionOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Захиалга олдсонгүй")

    order.status = "active"

    upgraded_place = None
    if order.place_id:
        place = db.query(Place).filter(Place.id == order.place_id).first()
        if place:
            place.is_verified = True
            place.is_featured = True
            place.subscription_tier = order.plan
            upgraded_place = place.name

    db.commit()
    db.refresh(order)

    return {
        "success": True,
        "order": order,
        "upgraded_place": upgraded_place,
        "message": "SmartPlace багц амжилттай идэвхэжлээ!",
    }


@router.get("/orders")
def list_subscription_orders(db: Session = Depends(get_db)):
    """
    Бүх SmartPlace багцын захиалга болон нийт орлогын статистик
    """
    orders = db.query(SubscriptionOrder).order_by(SubscriptionOrder.created_at.desc()).limit(50).all()
    active_orders = [o for o in orders if o.status == "active"]
    pending_orders = [o for o in orders if o.status == "pending"]
    total_revenue = sum(o.amount_mnt for o in active_orders)

    return {
        "total_subscription_revenue_mnt": total_revenue,
        "active_subscriptions_count": len(active_orders),
        "pending_count": len(pending_orders),
        "orders": orders,
    }
