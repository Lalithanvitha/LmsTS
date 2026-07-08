import { Model } from "../connection";
class Month extends Model {
  month_name!: string;
  month_num!: number;
  static get tableName() {
    return "months";
  }
}
export default Month;
