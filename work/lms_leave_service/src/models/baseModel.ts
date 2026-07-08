import { Model } from "objection";
class BaseModel extends Model {
  created_at!: unknown;
  updated_at!: unknown;
  /*static get columns(){
        created_at:'created_at';
        updated_at:'updated_at';
    }*/
  $beforeInsert() {
    this.created_at = new Date().toISOString();
    this.updated_at = new Date().toISOString();
  }
  $beforeUpdate() {
    this.updated_at = new Date().toISOString();
  }
}
export { BaseModel };
